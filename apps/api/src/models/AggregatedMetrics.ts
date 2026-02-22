import mongoose, { Schema, Document } from 'mongoose';
import { IAggregatedMetrics } from '@gatehub/shared';

export interface IAggregatedMetricsDocument extends IAggregatedMetrics, Document { }

const aggregatedMetricsSchema = new Schema<IAggregatedMetricsDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
            index: true
        },
        serviceId: {
            type: Schema.Types.ObjectId,
            ref: 'Service',
            index: true
        },
        routeId: {
            type: Schema.Types.ObjectId,
            ref: 'Route',
            index: true
        },
        date: {
            type: Date,
            required: true,
            index: true
        },
        hour: {
            type: Number,
            required: true,
            min: 0,
            max: 23
        },
        metrics: {
            totalRequests: {
                type: Number,
                default: 0
            },
            successfulRequests: {
                type: Number,
                default: 0
            },
            failedRequests: {
                type: Number,
                default: 0
            },
            avgResponseTime: {
                type: Number,
                default: 0
            },
            maxResponseTime: {
                type: Number,
                default: 0
            },
            minResponseTime: {
                type: Number,
                default: 0
            },
            totalDataTransferred: {
                type: Number,
                default: 0
            },
            uniqueIps: {
                type: Number,
                default: 0
            }
        }
    },
    {
        timestamps: true
    }
);

// Compound indexes for efficient querying
aggregatedMetricsSchema.index({ tenantId: 1, date: -1, hour: -1 });
aggregatedMetricsSchema.index({ tenantId: 1, serviceId: 1, date: -1 });
aggregatedMetricsSchema.index({ tenantId: 1, routeId: 1, date: -1 });
aggregatedMetricsSchema.index({ date: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL

export const AggregatedMetrics = mongoose.model<IAggregatedMetricsDocument>(
    'AggregatedMetrics',
    aggregatedMetricsSchema
);
