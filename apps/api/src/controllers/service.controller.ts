import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Service } from '../models/Service';
import { Route } from '../models/Route';
import { AuditLog } from '../models/AuditLog';
import { AuditAction, CreateServiceInput } from '@gatehub/shared';
import { NotFoundError, ConflictError } from '../utils/errors';

export const listServices = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const services = await Service.find({
            tenantId: req.user?.tenantId,
            isActive: true
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: services
        });
    } catch (error) {
        next(error);
    }
};

export const createService = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const input: CreateServiceInput = req.body;

        // Check for duplicate name
        const existing = await Service.findOne({
            tenantId: req.user?.tenantId,
            name: input.name
        });

        if (existing) {
            throw new ConflictError('Service with this name already exists');
        }

        const service = await Service.create({
            ...input,
            tenantId: req.user?.tenantId,
            isActive: true
        });

        // Audit Log
        await AuditLog.create({
            tenantId: req.user?.tenantId,
            userId: req.user?.userId,
            action: AuditAction.SERVICE_CREATED,
            resource: 'service',
            resourceId: service._id.toString(),
            ipAddress: req.ip,
            timestamp: new Date()
        });

        res.status(201).json({
            success: true,
            data: service
        });
    } catch (error) {
        next(error);
    }
};

export const getService = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            tenantId: req.user?.tenantId
        });

        if (!service) {
            throw new NotFoundError('Service not found');
        }

        res.status(200).json({
            success: true,
            data: service
        });
    } catch (error) {
        next(error);
    }
};

export const updateService = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const service = await Service.findOneAndUpdate(
            { _id: req.params.id, tenantId: req.user?.tenantId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!service) {
            throw new NotFoundError('Service not found');
        }

        await AuditLog.create({
            tenantId: req.user?.tenantId,
            userId: req.user?.userId,
            action: AuditAction.SERVICE_UPDATED,
            resource: 'service',
            resourceId: service._id.toString(),
            changes: req.body,
            ipAddress: req.ip
        });

        res.status(200).json({
            success: true,
            data: service
        });
    } catch (error) {
        next(error);
    }
};

export const deleteService = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const service = await Service.findOneAndDelete({
            _id: req.params.id,
            tenantId: req.user?.tenantId
        });

        if (!service) {
            throw new NotFoundError('Service not found');
        }

        // Cascade delete routes associated with this service
        await Route.deleteMany({ serviceId: service._id });

        await AuditLog.create({
            tenantId: req.user?.tenantId,
            userId: req.user?.userId,
            action: AuditAction.SERVICE_DELETED,
            resource: 'service',
            resourceId: service._id.toString(),
            ipAddress: req.ip
        });

        res.status(200).json({
            success: true,
            message: 'Service deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
