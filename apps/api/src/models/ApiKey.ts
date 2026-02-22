import mongoose, { Schema, Document } from 'mongoose';
import { IApiKey, RateLimitWindow } from '@gatehub/shared';

export interface IApiKeyDocument extends IApiKey, Document { }

const apiKeySchema = new Schema<IApiKeyDocument>(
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
        keyHash: {
            type: String,
            required: true,
            unique: true
        },
        prefix: {
            type: String,
            required: true,
            length: 8
        },
        permissions: {
            type: [String],
            default: ['read']
        },
        rateLimit: {
            requests: Number,
            window: {
                type: String,
                enum: Object.values(RateLimitWindow)
            }
        },
        expiresAt: Date,
        lastUsedAt: Date,
        isActive: {
            type: Boolean,
            default: true
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Indexes
apiKeySchema.index({ tenantId: 1 });
apiKeySchema.index({ keyHash: 1 });
apiKeySchema.index({ prefix: 1 });
apiKeySchema.index({ isActive: 1 });
apiKeySchema.index({ expiresAt: 1 });

export const ApiKey = mongoose.model<IApiKeyDocument>('ApiKey', apiKeySchema);
