import mongoose, { Schema, Document } from 'mongoose';
import { ITenant, PlanType } from '@gatehub/shared';

export interface ITenantDocument extends ITenant, Document { }

const tenantSchema = new Schema<ITenantDocument>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: /^[a-z0-9-]+$/
        },
        plan: {
            type: String,
            enum: Object.values(PlanType),
            default: PlanType.FREE
        },
        stripeCustomerId: {
            type: String,
            sparse: true
        },
        stripeSubscriptionId: {
            type: String,
            sparse: true
        },
        subscriptionStatus: {
            type: String,
            enum: ['active', 'canceled', 'past_due', 'trialing', 'incomplete']
        },
        quotas: {
            maxRequests: {
                type: Number,
                default: 10000
            },
            maxServices: {
                type: Number,
                default: 5
            },
            maxRoutes: {
                type: Number,
                default: 20
            },
            maxApiKeys: {
                type: Number,
                default: 10
            },
            maxTeamMembers: {
                type: Number,
                default: 5
            }
        },
        settings: {
            allowedOrigins: {
                type: [String],
                default: []
            },
            webhookSecret: String,
            customDomain: String
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Indexes
tenantSchema.index({ slug: 1 });
tenantSchema.index({ stripeCustomerId: 1 }, { sparse: true });
tenantSchema.index({ isActive: 1 });

export const Tenant = mongoose.model<ITenantDocument>('Tenant', tenantSchema);
