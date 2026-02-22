import mongoose, { Schema, Document } from 'mongoose';
import { IService } from '@gatehub/shared';

export interface IServiceDocument extends IService, Document { }

const serviceSchema = new Schema<IServiceDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        description: {
            type: String,
            maxlength: 500
        },
        baseUrl: {
            type: String,
            required: true
        },
        healthCheckUrl: String,
        isActive: {
            type: Boolean,
            default: true
        },
        timeout: {
            type: Number,
            default: 30000,
            min: 1000,
            max: 60000
        },
        retryPolicy: {
            maxRetries: {
                type: Number,
                default: 3,
                min: 0,
                max: 5
            },
            retryDelay: {
                type: Number,
                default: 1000,
                min: 100,
                max: 5000
            }
        },
        circuitBreaker: {
            enabled: {
                type: Boolean,
                default: false
            },
            threshold: {
                type: Number,
                default: 5,
                min: 1,
                max: 100
            },
            timeout: {
                type: Number,
                default: 60000,
                min: 1000,
                max: 60000
            }
        }
    },
    {
        timestamps: true
    }
);

// Indexes
serviceSchema.index({ tenantId: 1 });
serviceSchema.index({ isActive: 1 });
serviceSchema.index({ tenantId: 1, name: 1 });

export const Service = mongoose.model<IServiceDocument>('Service', serviceSchema);
