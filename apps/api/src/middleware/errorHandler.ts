import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';
import mongoose from 'mongoose';

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    logger.error('Error:', {
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method
    });

    // Handle known operational errors
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            error: {
                message: err.message,
                statusCode: err.statusCode
            }
        });
        return;
    }

    // Handle Zod validation errors
    if (err instanceof ZodError) {
        res.status(400).json({
            success: false,
            error: {
                message: 'Validation error',
                statusCode: 400,
                details: err.errors
            }
        });
        return;
    }

    // Handle Mongoose validation errors
    if (err instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
            success: false,
            error: {
                message: 'Validation error',
                statusCode: 400,
                details: Object.values(err.errors).map(e => e.message)
            }
        });
        return;
    }

    // Handle Mongoose duplicate key errors
    if (err.name === 'MongoServerError' && (err as any).code === 11000) {
        res.status(409).json({
            success: false,
            error: {
                message: 'Resource already exists',
                statusCode: 409
            }
        });
        return;
    }

    // Handle Mongoose cast errors
    if (err instanceof mongoose.Error.CastError) {
        res.status(400).json({
            success: false,
            error: {
                message: 'Invalid ID format',
                statusCode: 400
            }
        });
        return;
    }

    // Handle unknown errors
    res.status(500).json({
        success: false,
        error: {
            message: process.env.NODE_ENV === 'production'
                ? 'Internal server error'
                : err.message,
            statusCode: 500
        }
    });
};

// 404 handler
export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({
        success: false,
        error: {
            message: `Route ${req.method} ${req.path} not found`,
            statusCode: 404
        }
    });
};
