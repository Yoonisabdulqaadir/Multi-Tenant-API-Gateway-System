import mongoose, { Schema, Document } from 'mongoose';
import { IAlertRule, AlertType, AlertSeverity } from '@gatehub/shared';

export interface IAlertRuleDocument extends IAlertRule, Document { }

const alertRuleSchema = new Schema<IAlertRuleDocument>(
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
        type: {
            type: String,
            enum: Object.values(AlertType),
            required: true
        },
        severity: {
            type: String,
            enum: Object.values(AlertSeverity),
            required: true
        },
        condition: {
            metric: {
                type: String,
                required: true
            },
            operator: {
                type: String,
                enum: ['gt', 'lt', 'eq', 'gte', 'lte'],
                required: true
            },
            threshold: {
                type: Number,
                required: true
            },
            window: {
                type: Number,
                required: true,
                min: 1,
                max: 1440
            }
        },
        actions: {
            email: [String],
            webhook: String,
            slack: String
        },
        isActive: {
            type: Boolean,
            default: true
        },
        lastTriggeredAt: Date
    },
    {
        timestamps: true
    }
);

// Indexes
alertRuleSchema.index({ tenantId: 1 });
alertRuleSchema.index({ isActive: 1 });
alertRuleSchema.index({ type: 1 });

export const AlertRule = mongoose.model<IAlertRuleDocument>('AlertRule', alertRuleSchema);
