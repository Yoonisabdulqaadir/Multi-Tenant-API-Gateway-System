import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { User } from '../models/User';
import { Tenant } from '../models/Tenant';
import { Session } from '../models/Session';
import { AuditLog } from '../models/AuditLog';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, getTokenExpirationDate } from '../utils/jwt';
import { UnauthorizedError, ConflictError, ValidationError } from '../utils/errors';
import { RegisterInput, LoginInput, AuditAction } from '@gatehub/shared';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { sendWelcomeEmail } from '../services/email.service';

export const register = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { email, password, firstName, lastName, tenantName, tenantSlug }: RegisterInput = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new ConflictError('Email already registered');
        }

        // Check if tenant slug is taken
        const existingTenant = await Tenant.findOne({ slug: tenantSlug });
        if (existingTenant) {
            throw new ConflictError('Tenant slug already taken');
        }

        // Create tenant
        const tenant = await Tenant.create({
            name: tenantName,
            slug: tenantSlug,
            plan: 'free',
            quotas: {
                maxRequests: 10000,
                maxServices: 5,
                maxRoutes: 20,
                maxApiKeys: 10,
                maxTeamMembers: 5
            },
            settings: {
                allowedOrigins: []
            }
        });

        // Create user (owner)
        const user = await User.create({
            email,
            password,
            firstName,
            lastName,
            role: 'owner',
            tenantId: tenant._id
        });

        // Generate tokens
        const payload = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
            tenantId: tenant._id.toString()
        };

        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        // Create session
        await Session.create({
            userId: user._id,
            refreshToken,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
            expiresAt: getTokenExpirationDate(process.env.JWT_REFRESH_EXPIRES_IN || '7d')
        });

        // Log audit
        await AuditLog.create({
            tenantId: tenant._id,
            userId: user._id,
            action: AuditAction.USER_CREATED,
            resource: 'user',
            resourceId: user._id.toString(),
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        // Send welcome email (async, don't wait)
        sendWelcomeEmail(email, firstName, tenantName).catch(err => {
            console.error('Failed to send welcome email:', err);
        });

        res.status(201).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role
                },
                tenant: {
                    id: tenant._id,
                    name: tenant.name,
                    slug: tenant.slug,
                    plan: tenant.plan
                },
                accessToken,
                refreshToken
            }
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { email, password, mfaToken }: LoginInput = req.body;

        // Find user with password
        const user = await User.findOne({ email, isActive: true }).select('+password +mfaSecret');
        if (!user) {
            throw new UnauthorizedError('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new UnauthorizedError('Invalid credentials');
        }

        // Check MFA if enabled
        if (user.mfaEnabled) {
            if (!mfaToken) {
                res.status(200).json({
                    success: true,
                    data: {
                        mfaRequired: true
                    }
                });
                return;
            }

            const isValidToken = speakeasy.totp.verify({
                secret: user.mfaSecret!,
                encoding: 'base32',
                token: mfaToken,
                window: 2
            });

            if (!isValidToken) {
                throw new UnauthorizedError('Invalid MFA token');
            }
        }

        // Generate tokens
        const payload = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
            tenantId: user.tenantId?.toString()
        };

        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        // Create session
        await Session.create({
            userId: user._id,
            refreshToken,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
            expiresAt: getTokenExpirationDate(process.env.JWT_REFRESH_EXPIRES_IN || '7d')
        });

        // Update last login
        user.lastLoginAt = new Date();
        await user.save();

        // Log audit
        await AuditLog.create({
            tenantId: user.tenantId,
            userId: user._id,
            action: AuditAction.USER_LOGIN,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        // Get tenant if exists
        let tenant = null;
        if (user.tenantId) {
            tenant = await Tenant.findById(user.tenantId);
        }

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    mfaEnabled: user.mfaEnabled
                },
                tenant: tenant ? {
                    id: tenant._id,
                    name: tenant.name,
                    slug: tenant.slug,
                    plan: tenant.plan
                } : null,
                accessToken,
                refreshToken
            }
        });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw new UnauthorizedError('Refresh token required');
        }

        // Verify refresh token
        const payload = verifyRefreshToken(refreshToken);

        // Check if session exists
        const session = await Session.findOne({
            refreshToken,
            userId: payload.userId,
            expiresAt: { $gt: new Date() }
        });

        if (!session) {
            throw new UnauthorizedError('Invalid or expired refresh token');
        }

        // Generate new tokens
        const newAccessToken = generateAccessToken(payload);
        const newRefreshToken = generateRefreshToken(payload);

        // Update session with new refresh token
        session.refreshToken = newRefreshToken;
        session.expiresAt = getTokenExpirationDate(process.env.JWT_REFRESH_EXPIRES_IN || '7d');
        await session.save();

        res.status(200).json({
            success: true,
            data: {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            }
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { refreshToken } = req.body;

        if (refreshToken) {
            await Session.deleteOne({ refreshToken });
        }

        // Log audit
        if (req.user) {
            await AuditLog.create({
                tenantId: req.user.tenantId,
                userId: req.user.userId,
                action: AuditAction.USER_LOGOUT,
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            });
        }

        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        next(error);
    }
};

export const setupMFA = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            throw new UnauthorizedError();
        }

        const user = await User.findById(req.user.userId);
        if (!user) {
            throw new UnauthorizedError();
        }

        if (user.mfaEnabled) {
            throw new ValidationError('MFA is already enabled');
        }

        // Generate secret
        const secret = speakeasy.generateSecret({
            name: `GateHub (${user.email})`,
            issuer: 'GateHub'
        });

        // Generate QR code
        const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

        // Save secret (not enabled yet)
        user.mfaSecret = secret.base32;
        await user.save();

        res.status(200).json({
            success: true,
            data: {
                secret: secret.base32,
                qrCode
            }
        });
    } catch (error) {
        next(error);
    }
};

export const verifyMFA = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            throw new UnauthorizedError();
        }

        const { token } = req.body;

        const user = await User.findById(req.user.userId).select('+mfaSecret');
        if (!user || !user.mfaSecret) {
            throw new ValidationError('MFA setup not initiated');
        }

        const isValid = speakeasy.totp.verify({
            secret: user.mfaSecret,
            encoding: 'base32',
            token,
            window: 2
        });

        if (!isValid) {
            throw new ValidationError('Invalid MFA token');
        }

        // Enable MFA
        user.mfaEnabled = true;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'MFA enabled successfully'
        });
    } catch (error) {
        next(error);
    }
};

export const disableMFA = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            throw new UnauthorizedError();
        }

        const { token } = req.body;

        const user = await User.findById(req.user.userId).select('+mfaSecret');
        if (!user) {
            throw new UnauthorizedError();
        }

        if (!user.mfaEnabled) {
            throw new ValidationError('MFA is not enabled');
        }

        const isValid = speakeasy.totp.verify({
            secret: user.mfaSecret!,
            encoding: 'base32',
            token,
            window: 2
        });

        if (!isValid) {
            throw new ValidationError('Invalid MFA token');
        }

        // Disable MFA
        user.mfaEnabled = false;
        user.mfaSecret = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'MFA disabled successfully'
        });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            throw new UnauthorizedError();
        }

        const user = await User.findById(req.user.userId);
        if (!user) {
            throw new UnauthorizedError();
        }

        let tenant = null;
        if (user.tenantId) {
            tenant = await Tenant.findById(user.tenantId);
        }

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    mfaEnabled: user.mfaEnabled,
                    lastLoginAt: user.lastLoginAt
                },
                tenant: tenant ? {
                    id: tenant._id,
                    name: tenant.name,
                    slug: tenant.slug,
                    plan: tenant.plan,
                    quotas: tenant.quotas
                } : null
            }
        });
    } catch (error) {
        next(error);
    }
};
