import { Queue, QueueOptions } from 'bullmq';
import { logger } from '../utils/logger';

const connection = {
    host: process.env.REDIS_URL?.split('://')[1]?.split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
};

const defaultOptions: QueueOptions = {
    connection,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000
        },
        removeOnComplete: {
            count: 100,
            age: 24 * 3600
        },
        removeOnFail: {
            count: 1000,
            age: 7 * 24 * 3600
        }
    }
};

// Define queues
export const logsQueue = new Queue('logs', defaultOptions);
export const metricsQueue = new Queue('metrics', defaultOptions);
export const alertsQueue = new Queue('alerts', defaultOptions);
export const webhooksQueue = new Queue('webhooks', defaultOptions);
export const emailsQueue = new Queue('emails', defaultOptions);

// Queue event handlers
const setupQueueEvents = (queue: Queue, name: string) => {
    queue.on('error', (error) => {
        logger.error(`Queue ${name} error:`, error);
    });

    queue.on('waiting', (jobId) => {
        logger.debug(`Job ${jobId} is waiting in ${name} queue`);
    });

    queue.on('active', (job) => {
        logger.debug(`Job ${job.id} is active in ${name} queue`);
    });

    queue.on('completed', (job) => {
        logger.debug(`Job ${job.id} completed in ${name} queue`);
    });

    queue.on('failed', (job, error) => {
        logger.error(`Job ${job?.id} failed in ${name} queue:`, error);
    });
};

setupQueueEvents(logsQueue, 'logs');
setupQueueEvents(metricsQueue, 'metrics');
setupQueueEvents(alertsQueue, 'alerts');
setupQueueEvents(webhooksQueue, 'webhooks');
setupQueueEvents(emailsQueue, 'emails');

// Job interfaces
export interface LogJobData {
    tenantId: string;
    apiKeyId?: string;
    serviceId: string;
    routeId: string;
    method: string;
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

export interface MetricsJobData {
    tenantId: string;
    serviceId?: string;
    routeId?: string;
    date: Date;
    hour: number;
}

export interface AlertJobData {
    tenantId: string;
    alertRuleId: string;
    value: number;
    timestamp: Date;
}

export interface WebhookJobData {
    webhookId: string;
    event: string;
    payload: any;
    attempt?: number;
}

export interface EmailJobData {
    to: string | string[];
    subject: string;
    template: string;
    data: any;
}

// Helper functions to add jobs
export const addLogJob = async (data: LogJobData) => {
    await logsQueue.add('process-log', data, {
        priority: 10
    });
};

export const addMetricsJob = async (data: MetricsJobData) => {
    await metricsQueue.add('aggregate-metrics', data, {
        priority: 5
    });
};

export const addAlertJob = async (data: AlertJobData) => {
    await alertsQueue.add('check-alert', data, {
        priority: 1
    });
};

export const addWebhookJob = async (data: WebhookJobData) => {
    await webhooksQueue.add('dispatch-webhook', data, {
        priority: 3,
        attempts: data.attempt || 3
    });
};

export const addEmailJob = async (data: EmailJobData) => {
    await emailsQueue.add('send-email', data, {
        priority: 2
    });
};

// Graceful shutdown
export const closeQueues = async () => {
    await Promise.all([
        logsQueue.close(),
        metricsQueue.close(),
        alertsQueue.close(),
        webhooksQueue.close(),
        emailsQueue.close()
    ]);
    logger.info('All queues closed');
};
