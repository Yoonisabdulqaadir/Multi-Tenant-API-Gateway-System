import mongoose, { Schema, Document } from 'mongoose';
import { IPlan, PlanType } from '@gatehub/shared';

export interface IPlanDocument extends IPlan, Document { }

const planSchema = new Schema<IPlanDocument>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        type: {
            type: String,
            enum: Object.values(PlanType),
            required: true,
            unique: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        interval: {
            type: String,
            enum: ['month', 'year'],
            required: true
        },
        stripePriceId: String,
        features: {
            maxRequests: {
                type: Number,
                required: true
            },
            maxServices: {
                type: Number,
                required: true
            },
            maxRoutes: {
                type: Number,
                required: true
            },
            maxApiKeys: {
                type: Number,
                required: true
            },
            maxTeamMembers: {
                type: Number,
                required: true
            },
            analyticsRetention: {
                type: Number,
                required: true
            },
            customDomain: {
                type: Boolean,
                default: false
            },
            prioritySupport: {
                type: Boolean,
                default: false
            },
            sla: {
                type: Boolean,
                default: false
            }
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
planSchema.index({ type: 1 });
planSchema.index({ isActive: 1 });

export const Plan = mongoose.model<IPlanDocument>('Plan', planSchema);
