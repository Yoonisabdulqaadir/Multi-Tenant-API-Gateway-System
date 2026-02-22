import { Request, Response, NextFunction } from 'express';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Tenant } from '../models/Tenant';
import { Route } from '../models/Route';
import { Service } from '../models/Service';
import { ApiKey } from '../models/ApiKey';
import { verifyApiKey } from '../utils/apiKey';
import { generateCorrelationId } from '../utils/apiKey';
import { checkRateLimit, getRateLimitKey, cacheGet, cacheSet } from '../config/redis';
import { addLogJob, addWebhookJob } from '../services/queue.service';
import { NotFoundError, UnauthorizedError, RateLimitError } from '../utils/errors';
import { logger } from '../utils/logger';
import { HttpMethod, WebhookEvent } from '@gatehub/shared';

interface GatewayRequest extends Request {
    correlationId?: string;
    startTime?: number;
}

export const proxyRequest = async (
    req: GatewayRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const startTime = Date.now();
    req.startTime = startTime;
    req.correlationId = generateCorrelationId();

    try {
        const { tenantSlug, routeKey } = req.params;
        const pathSuffix = req.params[0] || '';

        logger.info(`Gateway request: ${tenantSlug}/${routeKey}/${pathSuffix}`, {
            correlationId: req.correlationId,
            method: req.method,
            ip: req.ip
        });

        // 1. Get tenant (with caching)
        const tenantCacheKey = `tenant:slug:${tenantSlug}`;
        let tenant = await cacheGet(tenantCacheKey);

        if (!tenant) {
            tenant = await Tenant.findOne({ slug: tenantSlug, isActive: true });
            if (!tenant) {
                throw new NotFoundError('Tenant not found');
            }
            await cacheSet(tenantCacheKey, tenant, 300); // Cache for 5 minutes
        }

        // 2. Get route (with caching)
        const routeCacheKey = `route:${tenant._id}:${routeKey}`;
        let route = await cacheGet(routeCacheKey);

        if (!route) {
            route = await Route.findOne({
                tenantId: tenant._id,
                key: routeKey,
                isActive: true
            }).populate('serviceId');

            if (!route) {
                throw new NotFoundError('Route not found');
            }
            await cacheSet(routeCacheKey, route, 300); // Cache for 5 minutes
        }

        // 3. Check if method is allowed
        if (!route.methods.includes(req.method as HttpMethod)) {
            res.status(405).json({
                success: false,
                error: {
                    message: `Method ${req.method} not allowed`,
                    statusCode: 405
                }
            });
            return;
        }

        // 4. Get service
        const service = route.serviceId;
        if (!service || !service.isActive) {
            throw new NotFoundError('Service not found or inactive');
        }

        // 5. Authenticate if required
        let apiKey = null;
        if (route.authentication.required) {
            const apiKeyHeader = req.headers['x-api-key'] as string;

            if (!apiKeyHeader) {
                throw new UnauthorizedError('API key required');
            }

            // Get API key from cache or database
            const apiKeyCacheKey = `apikey:${apiKeyHeader.substring(0, 16)}`;
            apiKey = await cacheGet(apiKeyCacheKey);

            if (!apiKey) {
                // Find by prefix
                const prefix = apiKeyHeader.substring(8, 16);
                apiKey = await ApiKey.findOne({
                    tenantId: tenant._id,
                    prefix,
                    isActive: true
                });

                if (!apiKey) {
                    throw new UnauthorizedError('Invalid API key');
                }

                // Verify hash
                const isValid = await verifyApiKey(apiKeyHeader, apiKey.keyHash);
                if (!isValid) {
                    throw new UnauthorizedError('Invalid API key');
                }

                await cacheSet(apiKeyCacheKey, apiKey, 300);
            }

            // Check if API key is expired
            if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) {
                throw new UnauthorizedError('API key expired');
            }

            // Update last used
            ApiKey.updateOne(
                { _id: apiKey._id },
                { lastUsedAt: new Date() }
            ).exec(); // Fire and forget
        }

        // 6. Apply rate limiting
        const rateLimitConfig = route.rateLimit || apiKey?.rateLimit;
        if (rateLimitConfig) {
            const identifier = apiKey?._id.toString() || req.ip;
            const windowSeconds = getWindowSeconds(rateLimitConfig.window);
            const rateLimitKey = getRateLimitKey(
                `${tenant._id}:${route._id}:${identifier}`,
                rateLimitConfig.window
            );

            const rateLimitResult = await checkRateLimit(
                rateLimitKey,
                rateLimitConfig.requests,
                windowSeconds
            );

            // Set rate limit headers
            res.setHeader('X-RateLimit-Limit', rateLimitConfig.requests);
            res.setHeader('X-RateLimit-Remaining', rateLimitResult.remaining);
            res.setHeader('X-RateLimit-Reset', new Date(rateLimitResult.resetAt).toISOString());

            if (!rateLimitResult.allowed) {
                // Log rate limit exceeded
                await addLogJob({
                    tenantId: tenant._id.toString(),
                    apiKeyId: apiKey?._id.toString(),
                    serviceId: service._id.toString(),
                    routeId: route._id.toString(),
                    method: req.method,
                    path: req.path,
                    statusCode: 429,
                    responseTime: Date.now() - startTime,
                    requestSize: JSON.stringify(req.body).length,
                    responseSize: 0,
                    ipAddress: req.ip,
                    userAgent: req.headers['user-agent'],
                    errorMessage: 'Rate limit exceeded',
                    correlationId: req.correlationId,
                    timestamp: new Date()
                });

                // Trigger webhook
                await addWebhookJob({
                    webhookId: tenant._id.toString(),
                    event: WebhookEvent.RATE_LIMIT_EXCEEDED,
                    payload: {
                        tenantId: tenant._id,
                        routeKey,
                        apiKeyId: apiKey?._id,
                        timestamp: new Date()
                    }
                });

                throw new RateLimitError();
            }
        }

        // 7. Check cache if enabled
        if (route.caching?.enabled && req.method === 'GET') {
            const cacheKey = `cache:${tenant._id}:${route._id}:${req.path}:${JSON.stringify(req.query)}`;
            const cachedResponse = await cacheGet(cacheKey);

            if (cachedResponse) {
                logger.debug('Cache hit', { correlationId: req.correlationId });
                res.setHeader('X-Cache', 'HIT');
                res.status(200).json(cachedResponse);

                // Log cache hit
                await addLogJob({
                    tenantId: tenant._id.toString(),
                    apiKeyId: apiKey?._id.toString(),
                    serviceId: service._id.toString(),
                    routeId: route._id.toString(),
                    method: req.method,
                    path: req.path,
                    statusCode: 200,
                    responseTime: Date.now() - startTime,
                    requestSize: 0,
                    responseSize: JSON.stringify(cachedResponse).length,
                    ipAddress: req.ip,
                    userAgent: req.headers['user-agent'],
                    correlationId: req.correlationId,
                    timestamp: new Date()
                });

                return;
            }
            res.setHeader('X-Cache', 'MISS');
        }

        // 8. Build target URL
        let targetPath = route.targetPath;

        // Replace path parameters
        if (pathSuffix) {
            targetPath = targetPath.replace('*', pathSuffix);
        }

        // Replace :id style parameters
        Object.keys(req.params).forEach(param => {
            if (param !== 'tenantSlug' && param !== 'routeKey' && param !== '0') {
                targetPath = targetPath.replace(`:${param}`, req.params[param]);
            }
        });

        const targetUrl = `${service.baseUrl}${targetPath}`;

        // 9. Build request config
        const requestConfig: AxiosRequestConfig = {
            method: req.method as any,
            url: targetUrl,
            headers: {
                ...req.headers,
                'X-Forwarded-For': req.ip,
                'X-Correlation-ID': req.correlationId
            },
            params: req.query,
            timeout: service.timeout,
            validateStatus: () => true // Don't throw on any status
        };

        // Remove host header to avoid conflicts
        delete requestConfig.headers!.host;
        delete requestConfig.headers!['x-api-key']; // Don't forward API key

        // Add body for non-GET requests
        if (req.method !== 'GET' && req.method !== 'HEAD') {
            requestConfig.data = req.body;
        }

        // Apply request transformations
        if (route.transformRequest) {
            if (route.transformRequest.headers) {
                requestConfig.headers = {
                    ...requestConfig.headers,
                    ...route.transformRequest.headers
                };
            }
            if (route.transformRequest.queryParams) {
                requestConfig.params = {
                    ...requestConfig.params,
                    ...route.transformRequest.queryParams
                };
            }
        }

        // 10. Make request with retry logic
        let response: AxiosResponse;
        let lastError: any;

        for (let attempt = 0; attempt <= service.retryPolicy.maxRetries; attempt++) {
            try {
                response = await axios(requestConfig);
                break; // Success, exit retry loop
            } catch (error: any) {
                lastError = error;
                logger.warn(`Request failed (attempt ${attempt + 1}/${service.retryPolicy.maxRetries + 1})`, {
                    correlationId: req.correlationId,
                    error: error.message
                });

                if (attempt < service.retryPolicy.maxRetries) {
                    await new Promise(resolve => setTimeout(resolve, service.retryPolicy.retryDelay));
                }
            }
        }

        if (!response!) {
            throw lastError || new Error('Request failed');
        }

        // 11. Apply response transformations
        let responseData = response.data;
        let responseHeaders = response.headers;

        if (route.transformResponse?.headers) {
            responseHeaders = {
                ...responseHeaders,
                ...route.transformResponse.headers
            };
        }

        // 12. Cache response if enabled
        if (route.caching?.enabled && req.method === 'GET' && response.status === 200) {
            const cacheKey = `cache:${tenant._id}:${route._id}:${req.path}:${JSON.stringify(req.query)}`;
            await cacheSet(cacheKey, responseData, route.caching.ttl);
        }

        // 13. Log request
        const responseTime = Date.now() - startTime;
        await addLogJob({
            tenantId: tenant._id.toString(),
            apiKeyId: apiKey?._id.toString(),
            serviceId: service._id.toString(),
            routeId: route._id.toString(),
            method: req.method,
            path: req.path,
            statusCode: response.status,
            responseTime,
            requestSize: JSON.stringify(req.body).length,
            responseSize: JSON.stringify(responseData).length,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
            errorMessage: response.status >= 400 ? response.statusText : undefined,
            correlationId: req.correlationId,
            timestamp: new Date()
        });

        // 14. Trigger webhooks for events
        if (response.status >= 400) {
            await addWebhookJob({
                webhookId: tenant._id.toString(),
                event: WebhookEvent.REQUEST_FAILED,
                payload: {
                    tenantId: tenant._id,
                    routeKey,
                    statusCode: response.status,
                    timestamp: new Date()
                }
            });
        } else {
            await addWebhookJob({
                webhookId: tenant._id.toString(),
                event: WebhookEvent.REQUEST_COMPLETED,
                payload: {
                    tenantId: tenant._id,
                    routeKey,
                    statusCode: response.status,
                    responseTime,
                    timestamp: new Date()
                }
            });
        }

        // 15. Send response
        res.setHeader('X-Correlation-ID', req.correlationId);
        res.setHeader('X-Response-Time', `${responseTime}ms`);

        // Forward selected headers
        const headersToForward = ['content-type', 'content-length', 'cache-control', 'etag'];
        headersToForward.forEach(header => {
            if (responseHeaders[header]) {
                res.setHeader(header, responseHeaders[header]);
            }
        });

        res.status(response.status).json(responseData);
    } catch (error) {
        // Log error
        if (req.correlationId && req.startTime) {
            const { tenantSlug, routeKey } = req.params;

            logger.error('Gateway error', {
                correlationId: req.correlationId,
                error: error instanceof Error ? error.message : 'Unknown error',
                tenantSlug,
                routeKey
            });
        }

        next(error);
    }
};

// Helper function to convert rate limit window to seconds
const getWindowSeconds = (window: string): number => {
    switch (window) {
        case 'second':
            return 1;
        case 'minute':
            return 60;
        case 'hour':
            return 3600;
        case 'day':
            return 86400;
        default:
            return 60;
    }
};
