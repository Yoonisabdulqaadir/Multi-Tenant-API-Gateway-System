import { nanoid } from 'nanoid';
import argon2 from 'argon2';

export const generateApiKey = (): string => {
    // Format: gh_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (40 chars total)
    const key = nanoid(32);
    return `gh_live_${key}`;
};

export const getApiKeyPrefix = (apiKey: string): string => {
    // Extract first 8 characters after the prefix
    return apiKey.substring(8, 16);
};

export const hashApiKey = async (apiKey: string): Promise<string> => {
    return argon2.hash(apiKey, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4
    });
};

export const verifyApiKey = async (apiKey: string, hash: string): Promise<boolean> => {
    try {
        return await argon2.verify(hash, apiKey);
    } catch (error) {
        return false;
    }
};

export const generateCorrelationId = (): string => {
    return nanoid(16);
};

export const generateInvitationToken = (): string => {
    return nanoid(32);
};

export const generateWebhookSecret = (): string => {
    return `whsec_${nanoid(32)}`;
};
