import { z } from 'zod';

// User Roles
export enum UserRole {
    SUPERADMIN = 'superadmin',
    OWNER = 'owner',
    ADMIN = 'admin',
    DEVELOPER = 'developer',
    BILLING = 'billing',
    ANALYST = 'analyst'
}

// Plan Types
export enum PlanType {
    FREE = 'free',
    STARTER = 'starter',
    PROFESSIONAL = 'professional',
    ENTERPRISE = 'enterprise'
}

// HTTP Methods
export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    PATCH = 'PATCH',
    DELETE = 'DELETE',
    OPTIONS = 'OPTIONS',
    HEAD = 'HEAD'
}

// Rate Limit Window
export enum RateLimitWindow {
    SECOND = 'second',
    MINUTE = 'minute',
    HOUR = 'hour',
    DAY = 'day'
}

// Alert Severity
export enum AlertSeverity {
    INFO = 'info',
    WARNING = 'warning',
    ERROR = 'error',
    CRITICAL = 'critical'
}

// Alert Type
export enum AlertType {
    RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
    ERROR_RATE_HIGH = 'error_rate_high',
    LATENCY_HIGH = 'latency_high',
    QUOTA_EXCEEDED = 'quota_exceeded',
    SERVICE_DOWN = 'service_down'
}

// Webhook Event
export enum WebhookEvent {
    REQUEST_COMPLETED = 'request.completed',
    REQUEST_FAILED = 'request.failed',
    RATE_LIMIT_EXCEEDED = 'rate_limit.exceeded',
    QUOTA_EXCEEDED = 'quota.exceeded',
    API_KEY_CREATED = 'api_key.created',
    API_KEY_REVOKED = 'api_key.revoked'
}

// Audit Action
export enum AuditAction {
    USER_LOGIN = 'user.login',
    USER_LOGOUT = 'user.logout',
    USER_CREATED = 'user.created',
    USER_UPDATED = 'user.updated',
    USER_DELETED = 'user.deleted',
    API_KEY_CREATED = 'api_key.created',
    API_KEY_UPDATED = 'api_key.updated',
    API_KEY_REVOKED = 'api_key.revoked',
    SERVICE_CREATED = 'service.created',
    SERVICE_UPDATED = 'service.updated',
    SERVICE_DELETED = 'service.deleted',
    ROUTE_CREATED = 'route.created',
    ROUTE_UPDATED = 'route.updated',
    ROUTE_DELETED = 'route.deleted',
    TENANT_CREATED = 'tenant.created',
    TENANT_UPDATED = 'tenant.updated',
    SETTINGS_UPDATED = 'settings.updated'
}

// Interfaces
export interface ITenant {
    _id: string;
    name: string;
    slug: string;
    plan: PlanType;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    subscriptionStatus?: string;
    quotas: {
        maxRequests: number;
        maxServices: number;
        maxRoutes: number;
        maxApiKeys: number;
        maxTeamMembers: number;
    };
    settings: {
        allowedOrigins: string[];
        webhookSecret?: string;
        customDomain?: string;
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUser {
    _id: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    tenantId?: string;
    mfaEnabled: boolean;
    mfaSecret?: string;
    isActive: boolean;
    lastLoginAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface IApiKey {
    _id: string;
    tenantId: string;
    name: string;
    keyHash: string;
    prefix: string;
    permissions: string[];
    rateLimit?: {
        requests: number;
        window: RateLimitWindow;
    };
    expiresAt?: Date;
    lastUsedAt?: Date;
    isActive: boolean;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface IService {
    _id: string;
    tenantId: string;
    name: string;
    description?: string;
    baseUrl: string;
    healthCheckUrl?: string;
    isActive: boolean;
    timeout: number;
    retryPolicy: {
        maxRetries: number;
        retryDelay: number;
    };
    circuitBreaker: {
        enabled: boolean;
        threshold: number;
        timeout: number;
    };
    createdAt: Date;
    updatedAt: Date;
}

export interface IRoute {
    _id: string;
    tenantId: string;
    serviceId: string;
    key: string;
    path: string;
    methods: HttpMethod[];
    targetPath: string;
    rateLimit?: {
        requests: number;
        window: RateLimitWindow;
    };
    authentication: {
        required: boolean;
        type?: 'api_key' | 'jwt' | 'oauth';
    };
    transformRequest?: {
        headers?: Record<string, string>;
        queryParams?: Record<string, string>;
    };
    transformResponse?: {
        headers?: Record<string, string>;
    };
    caching?: {
        enabled: boolean;
        ttl: number;
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUsageLog {
    _id: string;
    tenantId: string;
    apiKeyId?: string;
    serviceId: string;
    routeId: string;
    method: HttpMethod;
    path: string;
    statusCode: number;
    responseTime: number;
    requestSize: number;
    responseSize: number;
    ipAddress: string;
    userAgent?: string;
    errorMessage?: string;
    correlationId: string;
    timestamp: Date;
}

export interface IAggregatedMetrics {
    _id: string;
    tenantId: string;
    serviceId?: string;
    routeId?: string;
    date: Date;
    hour: number;
    metrics: {
        totalRequests: number;
        successfulRequests: number;
        failedRequests: number;
        avgResponseTime: number;
        maxResponseTime: number;
        minResponseTime: number;
        totalDataTransferred: number;
        uniqueIps: number;
    };
    createdAt: Date;
}

export interface IWebhook {
    _id: string;
    tenantId: string;
    url: string;
    events: WebhookEvent[];
    secret: string;
    isActive: boolean;
    retryPolicy: {
        maxRetries: number;
        retryDelay: number;
    };
    lastTriggeredAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface IAlertRule {
    _id: string;
    tenantId: string;
    name: string;
    type: AlertType;
    severity: AlertSeverity;
    condition: {
        metric: string;
        operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
        threshold: number;
        window: number; // in minutes
    };
    actions: {
        email?: string[];
        webhook?: string;
        slack?: string;
    };
    isActive: boolean;
    lastTriggeredAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface IAuditLog {
    _id: string;
    tenantId?: string;
    userId: string;
    action: AuditAction;
    resource?: string;
    resourceId?: string;
    changes?: Record<string, any>;
    ipAddress: string;
    userAgent?: string;
    timestamp: Date;
}

export interface IPlan {
    _id: string;
    name: string;
    type: PlanType;
    price: number;
    interval: 'month' | 'year';
    stripePriceId?: string;
    features: {
        maxRequests: number;
        maxServices: number;
        maxRoutes: number;
        maxApiKeys: number;
        maxTeamMembers: number;
        analyticsRetention: number; // days
        customDomain: boolean;
        prioritySupport: boolean;
        sla: boolean;
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface IInvitation {
    _id: string;
    tenantId: string;
    email: string;
    role: UserRole;
    token: string;
    expiresAt: Date;
    acceptedAt?: Date;
    invitedBy: string;
    createdAt: Date;
}

export interface ISession {
    _id: string;
    userId: string;
    refreshToken: string;
    ipAddress: string;
    userAgent?: string;
    expiresAt: Date;
    createdAt: Date;
}

// Zod Schemas for Validation
export const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(100),
    firstName: z.string().min(1).max(50),
    lastName: z.string().min(1).max(50),
    tenantName: z.string().min(1).max(100),
    tenantSlug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/)
});

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
    mfaToken: z.string().optional()
});

export const createServiceSchema = z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(500).optional(),
    baseUrl: z.string().url(),
    healthCheckUrl: z.string().url().optional(),
    timeout: z.number().min(1000).max(60000).default(30000),
    retryPolicy: z.object({
        maxRetries: z.number().min(0).max(5).default(3),
        retryDelay: z.number().min(100).max(5000).default(1000)
    }).optional(),
    circuitBreaker: z.object({
        enabled: z.boolean().default(false),
        threshold: z.number().min(1).max(100).default(5),
        timeout: z.number().min(1000).max(60000).default(60000)
    }).optional()
});

export const createRouteSchema = z.object({
    serviceId: z.string(),
    key: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
    path: z.string().min(1),
    methods: z.array(z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'])),
    targetPath: z.string().min(1),
    rateLimit: z.object({
        requests: z.number().min(1),
        window: z.enum(['second', 'minute', 'hour', 'day'])
    }).optional(),
    authentication: z.object({
        required: z.boolean(),
        type: z.enum(['api_key', 'jwt', 'oauth']).optional()
    }),
    transformRequest: z.object({
        headers: z.record(z.string()).optional(),
        queryParams: z.record(z.string()).optional()
    }).optional(),
    transformResponse: z.object({
        headers: z.record(z.string()).optional()
    }).optional(),
    caching: z.object({
        enabled: z.boolean(),
        ttl: z.number().min(1)
    }).optional()
});

export const createApiKeySchema = z.object({
    name: z.string().min(1).max(100),
    permissions: z.array(z.string()).default(['read']),
    rateLimit: z.object({
        requests: z.number().min(1),
        window: z.enum(['second', 'minute', 'hour', 'day'])
    }).optional(),
    expiresAt: z.string().datetime().optional()
});

export const createWebhookSchema = z.object({
    url: z.string().url(),
    events: z.array(z.string()),
    secret: z.string().optional(),
    retryPolicy: z.object({
        maxRetries: z.number().min(0).max(5).default(3),
        retryDelay: z.number().min(100).max(5000).default(1000)
    }).optional()
});

export const createAlertRuleSchema = z.object({
    name: z.string().min(1).max(100),
    type: z.enum(['rate_limit_exceeded', 'error_rate_high', 'latency_high', 'quota_exceeded', 'service_down']),
    severity: z.enum(['info', 'warning', 'error', 'critical']),
    condition: z.object({
        metric: z.string(),
        operator: z.enum(['gt', 'lt', 'eq', 'gte', 'lte']),
        threshold: z.number(),
        window: z.number().min(1).max(1440)
    }),
    actions: z.object({
        email: z.array(z.string().email()).optional(),
        webhook: z.string().url().optional(),
        slack: z.string().url().optional()
    })
});

export const inviteUserSchema = z.object({
    email: z.string().email(),
    role: z.enum(['admin', 'developer', 'billing', 'analyst'])
});

export const updateTenantSettingsSchema = z.object({
    allowedOrigins: z.array(z.string().url()).optional(),
    customDomain: z.string().optional()
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type CreateRouteInput = z.infer<typeof createRouteSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;
export type CreateAlertRuleInput = z.infer<typeof createAlertRuleSchema>;
export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type UpdateTenantSettingsInput = z.infer<typeof updateTenantSettingsSchema>;
