import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog, AuditAction } from '@gatehub/shared';

export interface IAuditLogDocument extends IAuditLog, Document { }

const auditLogSchema = new Schema<IAuditLogDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            index: true
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        action: {
            type: String,
            enum: Object.values(AuditAction),
            required: true,
            index: true
        },
        resource: String,
        resourceId: {
            type: String,
            index: true
        },
        changes: {
            type: Map,
            of: Schema.Types.Mixed
        },
        ipAddress: {
            type: String,
            required: true
        },
        userAgent: String,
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
            granularity: 'hours'
        }
    }
);

// Compound indexes for audit queries
auditLogSchema.index({ tenantId: 1, timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31536000 }); // 1 year TTL

export const AuditLog = mongoose.model<IAuditLogDocument>('AuditLog', auditLogSchema);
