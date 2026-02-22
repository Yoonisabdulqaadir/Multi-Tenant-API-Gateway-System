import mongoose, { Schema, Document } from 'mongoose';
import { IRoute, HttpMethod, RateLimitWindow } from '@gatehub/shared';

export interface IRouteDocument extends IRoute, Document { }

const routeSchema = new Schema<IRouteDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true
        },
        serviceId: {
            type: Schema.Types.ObjectId,
            ref: 'Service',
            required: true
        },
        key: {
            type: String,
            required: true,
            trim: true,
            match: /^[a-z0-9-]+$/
        },
        path: {
            type: String,
            required: true
        },
        methods: {
            type: [String],
            enum: Object.values(HttpMethod),
            required: true
        },
        targetPath: {
            type: String,
            required: true
        },
        rateLimit: {
            requests: Number,
            window: {
                type: String,
                enum: Object.values(RateLimitWindow)
            }
        },
        authentication: {
            required: {
                type: Boolean,
                default: true
            },
            type: {
                type: String,
                enum: ['api_key', 'jwt', 'oauth']
            }
        },
        transformRequest: {
            headers: {
                type: Map,
                of: String
            },
            queryParams: {
                type: Map,
                of: String
            }
        },
        transformResponse: {
            headers: {
                type: Map,
                of: String
            }
        },
        caching: {
            enabled: {
                type: Boolean,
                default: false
            },
            ttl: {
                type: Number,
                min: 1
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
routeSchema.index({ tenantId: 1 });
routeSchema.index({ serviceId: 1 });
routeSchema.index({ key: 1 });
routeSchema.index({ tenantId: 1, key: 1 }, { unique: true });
routeSchema.index({ isActive: 1 });

export const Route = mongoose.model<IRouteDocument>('Route', routeSchema);
