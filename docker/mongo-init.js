// MongoDB initialization script for Docker
db = db.getSiblingDB('gatehub');

// Create collections with validation
db.createCollection('tenants');
db.createCollection('users');
db.createCollection('apikeys');
db.createCollection('services');
db.createCollection('routes');
db.createCollection('usagelogs');
db.createCollection('aggregatedmetrics');
db.createCollection('webhooks');
db.createCollection('alertrules');
db.createCollection('auditlogs');
db.createCollection('plans');
db.createCollection('invitations');
db.createCollection('sessions');

// Create indexes for tenants
db.tenants.createIndex({ slug: 1 }, { unique: true });
db.tenants.createIndex({ stripeCustomerId: 1 }, { sparse: true });
db.tenants.createIndex({ isActive: 1 });

// Create indexes for users
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ tenantId: 1 });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });

// Create indexes for API keys
db.apikeys.createIndex({ tenantId: 1 });
db.apikeys.createIndex({ keyHash: 1 }, { unique: true });
db.apikeys.createIndex({ prefix: 1 });
db.apikeys.createIndex({ isActive: 1 });
db.apikeys.createIndex({ expiresAt: 1 });

// Create indexes for services
db.services.createIndex({ tenantId: 1 });
db.services.createIndex({ isActive: 1 });
db.services.createIndex({ tenantId: 1, name: 1 });

// Create indexes for routes
db.routes.createIndex({ tenantId: 1 });
db.routes.createIndex({ serviceId: 1 });
db.routes.createIndex({ key: 1 });
db.routes.createIndex({ tenantId: 1, key: 1 }, { unique: true });
db.routes.createIndex({ isActive: 1 });

// Create indexes for usage logs
db.usagelogs.createIndex({ tenantId: 1, timestamp: -1 });
db.usagelogs.createIndex({ tenantId: 1, serviceId: 1, timestamp: -1 });
db.usagelogs.createIndex({ tenantId: 1, routeId: 1, timestamp: -1 });
db.usagelogs.createIndex({ correlationId: 1 });

// Create indexes for aggregated metrics
db.aggregatedmetrics.createIndex({ tenantId: 1, date: -1, hour: -1 });
db.aggregatedmetrics.createIndex({ tenantId: 1, serviceId: 1, date: -1 });
db.aggregatedmetrics.createIndex({ tenantId: 1, routeId: 1, date: -1 });

// Create indexes for webhooks
db.webhooks.createIndex({ tenantId: 1 });
db.webhooks.createIndex({ isActive: 1 });

// Create indexes for alert rules
db.alertrules.createIndex({ tenantId: 1 });
db.alertrules.createIndex({ isActive: 1 });
db.alertrules.createIndex({ type: 1 });

// Create indexes for audit logs
db.auditlogs.createIndex({ tenantId: 1, timestamp: -1 });
db.auditlogs.createIndex({ userId: 1, timestamp: -1 });
db.auditlogs.createIndex({ action: 1, timestamp: -1 });

// Create indexes for plans
db.plans.createIndex({ type: 1 }, { unique: true });
db.plans.createIndex({ isActive: 1 });

// Create indexes for invitations
db.invitations.createIndex({ tenantId: 1 });
db.invitations.createIndex({ email: 1 });
db.invitations.createIndex({ token: 1 }, { unique: true });
db.invitations.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Create indexes for sessions
db.sessions.createIndex({ userId: 1 });
db.sessions.createIndex({ refreshToken: 1 }, { unique: true });
db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

print('MongoDB initialized successfully with indexes');
