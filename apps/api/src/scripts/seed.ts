import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Tenant } from '../models/Tenant';
import { User } from '../models/User';
import { Plan } from '../models/Plan';
import { Service } from '../models/Service';
import { Route } from '../models/Route';
import { ApiKey } from '../models/ApiKey';
import { generateApiKey, hashApiKey, getApiKeyPrefix } from '../utils/apiKey';
import { PlanType, UserRole, HttpMethod } from '@gatehub/shared';

dotenv.config();

const seed = async () => {
    try {
        console.log('🌱 Starting database seed...\n');

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gatehub');
        console.log('✅ Connected to MongoDB\n');

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await Promise.all([
            Tenant.deleteMany({}),
            User.deleteMany({}),
            Plan.deleteMany({}),
            Service.deleteMany({}),
            Route.deleteMany({}),
            ApiKey.deleteMany({})
        ]);
        console.log('✅ Existing data cleared\n');

        // Create plans
        console.log('📋 Creating subscription plans...');
        const plans = await Plan.create([
            {
                name: 'Free',
                type: PlanType.FREE,
                price: 0,
                interval: 'month',
                features: {
                    maxRequests: 10000,
                    maxServices: 5,
                    maxRoutes: 20,
                    maxApiKeys: 10,
                    maxTeamMembers: 5,
                    analyticsRetention: 7,
                    customDomain: false,
                    prioritySupport: false,
                    sla: false
                },
                isActive: true
            },
            {
                name: 'Starter',
                type: PlanType.STARTER,
                price: 29,
                interval: 'month',
                stripePriceId: 'price_starter_monthly',
                features: {
                    maxRequests: 100000,
                    maxServices: 20,
                    maxRoutes: 100,
                    maxApiKeys: 50,
                    maxTeamMembers: 10,
                    analyticsRetention: 30,
                    customDomain: false,
                    prioritySupport: false,
                    sla: false
                },
                isActive: true
            },
            {
                name: 'Professional',
                type: PlanType.PROFESSIONAL,
                price: 99,
                interval: 'month',
                stripePriceId: 'price_professional_monthly',
                features: {
                    maxRequests: 1000000,
                    maxServices: 100,
                    maxRoutes: 500,
                    maxApiKeys: 200,
                    maxTeamMembers: 50,
                    analyticsRetention: 90,
                    customDomain: true,
                    prioritySupport: true,
                    sla: false
                },
                isActive: true
            },
            {
                name: 'Enterprise',
                type: PlanType.ENTERPRISE,
                price: 299,
                interval: 'month',
                stripePriceId: 'price_enterprise_monthly',
                features: {
                    maxRequests: -1, // Unlimited
                    maxServices: -1,
                    maxRoutes: -1,
                    maxApiKeys: -1,
                    maxTeamMembers: -1,
                    analyticsRetention: 365,
                    customDomain: true,
                    prioritySupport: true,
                    sla: true
                },
                isActive: true
            }
        ]);
        console.log(`✅ Created ${plans.length} subscription plans\n`);

        // Create SuperAdmin user
        console.log('👤 Creating SuperAdmin user...');
        const superAdmin = await User.create({
            email: 'admin@gatehub.io',
            password: 'Admin123!@#',
            firstName: 'Super',
            lastName: 'Admin',
            role: UserRole.SUPERADMIN,
            isActive: true
        });
        console.log('✅ SuperAdmin created');
        console.log(`   Email: ${superAdmin.email}`);
        console.log(`   Password: Admin123!@#\n`);

        // Create demo tenant
        console.log('🏢 Creating demo tenant (Acme Corporation)...');
        const tenant = await Tenant.create({
            name: 'Acme Corporation',
            slug: 'acme',
            plan: PlanType.PROFESSIONAL,
            quotas: {
                maxRequests: 1000000,
                maxServices: 100,
                maxRoutes: 500,
                maxApiKeys: 200,
                maxTeamMembers: 50
            },
            settings: {
                allowedOrigins: ['http://localhost:3000', 'https://acme.example.com']
            },
            isActive: true
        });
        console.log(`✅ Tenant created: ${tenant.name} (${tenant.slug})\n`);

        // Create demo owner user
        console.log('👤 Creating demo owner user...');
        const owner = await User.create({
            email: 'owner@acme.com',
            password: 'Owner123!@#',
            firstName: 'John',
            lastName: 'Doe',
            role: UserRole.OWNER,
            tenantId: tenant._id,
            isActive: true
        });
        console.log('✅ Owner created');
        console.log(`   Email: ${owner.email}`);
        console.log(`   Password: Owner123!@#\n`);

        // Create demo developer user
        console.log('👤 Creating demo developer user...');
        const developer = await User.create({
            email: 'dev@acme.com',
            password: 'Dev123!@#',
            firstName: 'Jane',
            lastName: 'Smith',
            role: UserRole.DEVELOPER,
            tenantId: tenant._id,
            isActive: true
        });
        console.log('✅ Developer created');
        console.log(`   Email: ${developer.email}`);
        console.log(`   Password: Dev123!@#\n`);

        // Create demo service
        console.log('🔧 Creating demo service...');
        const service = await Service.create({
            tenantId: tenant._id,
            name: 'JSONPlaceholder API',
            description: 'Free fake API for testing and prototyping',
            baseUrl: 'https://jsonplaceholder.typicode.com',
            healthCheckUrl: 'https://jsonplaceholder.typicode.com/posts/1',
            timeout: 30000,
            retryPolicy: {
                maxRetries: 3,
                retryDelay: 1000
            },
            circuitBreaker: {
                enabled: true,
                threshold: 5,
                timeout: 60000
            },
            isActive: true
        });
        console.log(`✅ Service created: ${service.name}\n`);

        // Create demo routes
        console.log('🛣️  Creating demo routes...');
        const routes = await Route.create([
            {
                tenantId: tenant._id,
                serviceId: service._id,
                key: 'get-posts',
                path: '/posts',
                methods: [HttpMethod.GET],
                targetPath: '/posts',
                rateLimit: {
                    requests: 100,
                    window: 'minute'
                },
                authentication: {
                    required: true,
                    type: 'api_key'
                },
                caching: {
                    enabled: true,
                    ttl: 300
                },
                isActive: true
            },
            {
                tenantId: tenant._id,
                serviceId: service._id,
                key: 'get-post',
                path: '/posts/:id',
                methods: [HttpMethod.GET],
                targetPath: '/posts/:id',
                rateLimit: {
                    requests: 100,
                    window: 'minute'
                },
                authentication: {
                    required: true,
                    type: 'api_key'
                },
                caching: {
                    enabled: true,
                    ttl: 300
                },
                isActive: true
            },
            {
                tenantId: tenant._id,
                serviceId: service._id,
                key: 'create-post',
                path: '/posts',
                methods: [HttpMethod.POST],
                targetPath: '/posts',
                rateLimit: {
                    requests: 50,
                    window: 'minute'
                },
                authentication: {
                    required: true,
                    type: 'api_key'
                },
                isActive: true
            }
        ]);
        console.log(`✅ Created ${routes.length} routes\n`);

        // Create demo API key
        console.log('🔑 Creating demo API key...');
        const plainApiKey = generateApiKey();
        const keyHash = await hashApiKey(plainApiKey);
        const prefix = getApiKeyPrefix(plainApiKey);

        const apiKey = await ApiKey.create({
            tenantId: tenant._id,
            name: 'Development Key',
            keyHash,
            prefix,
            permissions: ['read', 'write'],
            rateLimit: {
                requests: 1000,
                window: 'hour'
            },
            isActive: true,
            createdBy: owner._id
        });
        console.log('✅ API Key created');
        console.log(`   Name: ${apiKey.name}`);
        console.log(`   Key: ${plainApiKey}`);
        console.log(`   ⚠️  IMPORTANT: Save this key! It won't be shown again.\n`);

        console.log('🎉 Database seeded successfully!\n');
        console.log('📝 Summary:');
        console.log(`   - ${plans.length} subscription plans`);
        console.log(`   - 1 SuperAdmin user`);
        console.log(`   - 1 demo tenant (${tenant.slug})`);
        console.log(`   - 2 demo users (owner + developer)`);
        console.log(`   - 1 demo service`);
        console.log(`   - ${routes.length} demo routes`);
        console.log(`   - 1 demo API key\n`);

        console.log('🚀 You can now:');
        console.log(`   1. Login as SuperAdmin: admin@gatehub.io / Admin123!@#`);
        console.log(`   2. Login as Owner: owner@acme.com / Owner123!@#`);
        console.log(`   3. Login as Developer: dev@acme.com / Dev123!@#`);
        console.log(`   4. Test the gateway: http://localhost:5000/gateway/acme/get-posts`);
        console.log(`      Header: X-API-Key: ${plainApiKey}\n`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    }
};

seed();
