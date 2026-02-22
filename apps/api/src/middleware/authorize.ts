import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { UserRole } from '@gatehub/shared';

export const authorize = (...allowedRoles: UserRole[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required');
            }

            if (!allowedRoles.includes(req.user.role as UserRole)) {
                throw new ForbiddenError('Insufficient permissions');
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

export const requireTenant = (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
        if (!req.user) {
            throw new UnauthorizedError('Authentication required');
        }

        if (!req.user.tenantId) {
            throw new ForbiddenError('Tenant access required');
        }

        next();
    } catch (error) {
        next(error);
    }
};

export const requireSuperAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
        if (!req.user) {
            throw new UnauthorizedError('Authentication required');
        }

        if (req.user.role !== UserRole.SUPERADMIN) {
            throw new ForbiddenError('Superadmin access required');
        }

        next();
    } catch (error) {
        next(error);
    }
};
