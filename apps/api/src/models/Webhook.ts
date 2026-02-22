import mongoose, { Schema, Document } from 'mongoose';
import { IWebhook, WebhookEvent } from '@gatehub/shared';

export interface IWebhookDocument extends IWebhook, Document { }

const webhookSchema = new Schema<IWebhookDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true
        },
        url: {
            type: String,
            required: true
        },
        events: {
            type: [String],
            enum: Object.values(WebhookEvent),
            required: true
        },
        secret: {
            type: String,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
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
        lastTriggeredAt: Date
    },
    {
        timestamps: true
    }
);

// Indexes
webhookSchema.index({ tenantId: 1 });
webhookSchema.index({ isActive: 1 });

export const Webhook = mongoose.model<IWebhookDocument>('Webhook', webhookSchema);
