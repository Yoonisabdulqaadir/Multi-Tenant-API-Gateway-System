import mongoose, { Schema, Document } from 'mongoose';
import { IUsageLog, HttpMethod } from '@gatehub/shared';

export interface IUsageLogDocument extends IUsageLog, Document { }

const usageLogSchema = new Schema<IUsageLogDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
            index: true
        },
        apiKeyId: {
            type: Schema.Types.ObjectId,
            ref: 'ApiKey',
            index: true
        },
        serviceId: {
            type: Schema.Types.ObjectId,
            ref: 'Service',
            required: true,
            index: true
        },
        routeId: {
            type: Schema.Types.ObjectId,
            ref: 'Route',
            required: true,
            index: true
        },
        method: {
            type: String,
            enum: Object.values(HttpMethod),
            required: true
        },
        path: {
            type: String,
            required: true
        },
        statusCode: {
            type: Number,
            required: true
        },
        responseTime: {
            type: Number,
            required: true
        },
        requestSize: {
            type: Number,
            default: 0
        },
        responseSize: {
            type: Number,
            default: 0
        },
        ipAddress: {
            type: String,
            required: true
        },
        userAgent: String,
        errorMessage: String,
        correlationId: {
            type: String,
            required: true,
            index: true
        },
        timestamp: {
            type: Date,
            default: Date.now,
            index: true
        }
    },
    {
        timeseries: {
            timeField: 'timestamp',
            metaField: 'tenantId',
            granularity: 'minutes'
        }
    }
);

// Compound indexes for analytics queries
usageLogSchema.index({ tenantId: 1, timestamp: -1 });
usageLogSchema.index({ tenantId: 1, serviceId: 1, timestamp: -1 });
usageLogSchema.index({ tenantId: 1, routeId: 1, timestamp: -1 });
usageLogSchema.index({ tenantId: 1, statusCode: 1, timestamp: -1 });

export const UsageLog = mongoose.model<IUsageLogDocument>('UsageLog', usageLogSchema);
