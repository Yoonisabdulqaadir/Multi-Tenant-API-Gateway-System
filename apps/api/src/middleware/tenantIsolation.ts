import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { ForbiddenError } from '../utils/errors';
import { Tenant } from '../models/Tenant';
import { cacheGet, cacheSet } from '../config/redis';

export const tenantIsolation = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user || !req.user.tenantId) {
            throw new ForbiddenError('Tenant access required');
        }

        // Check tenant exists and is active
        const cacheKey = `tenant:${req.user.tenantId}`;
        let tenant = await cacheGet(cacheKey);

        if (!tenant) {
            tenant = await Tenant.findById(req.user.tenantId);
            if (tenant) {
                await cacheSet(cacheKey, tenant, 300); // Cache for 5 minutes
            }
        }

        if (!tenant || !tenant.isActive) {
            throw new ForbiddenError('Tenant is inactive or not found');
        }

        // Attach tenant to request
        (req as any).tenant = tenant;

        next();
    } catch (error) {
        next(error);
    }
};
