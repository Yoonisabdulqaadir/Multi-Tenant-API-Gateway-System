# GateHub - File Generation Guide

This document provides templates and guidance for generating the remaining files needed to complete the GateHub system.

## Current Status

### ✅ Completed (Core Foundation)
- Project structure and configuration
- All 13 Mongoose models
- Shared types and Zod schemas
- Database and Redis configuration
- Authentication utilities (JWT, API keys)
- Core middleware (auth, authorize, validate, error handling, tenant isolation)
- Queue service (BullMQ)
- Email service
- Authentication controller and routes
- Main Express app entry point
- Docker Compose configuration
- Seed script
- README and documentation

### 📝 Remaining Files to Create

## 1. Backend Controllers (Priority: HIGH)

### apps/api/src/controllers/service.controller.ts
```typescript
// CRUD operations for services
// - List services (with tenant isolation)
// - Create service (validate quotas)
// - Get service by ID
// - Update service
// - Delete service (cascade delete routes)
// - Test service health check
```

### apps/api/src/controllers/route.controller.ts
```typescript
// CRUD operations for routes
// - List routes (with service population)
// - Create route (validate quotas, unique key)
// - Get route by ID
// - Update route
// - Delete route
// - Test route
```

### apps/api/src/controllers/apiKey.controller.ts
```typescript
// API Key management
// - List API keys (hide full key, show prefix only)
// - Generate API key (return plain key once)
// - Get API key details
// - Update API key (permissions, rate limits)
// - Revoke API key
// - Regenerate API key
```

### apps/api/src/controllers/analytics.controller.ts
```typescript
// Analytics endpoints
// - Get overview (total requests, success rate, avg response time)
// - Get request analytics (time series data)
// - Get performance metrics
// - Get error analytics
// - Get top routes/services
// - Export analytics data
```

### apps/api/src/controllers/webhook.controller.ts
```typescript
// Webhook management
// - List webhooks
// - Create webhook
// - Update webhook
// - Delete webhook
// - Test webhook
// - View webhook delivery logs
```

### apps/api/src/controllers/alert.controller.ts
```typescript
// Alert rule management
// - List alert rules
// - Create alert rule
// - Update alert rule
// - Delete alert rule
// - Get alert history
// - Test alert rule
```

### apps/api/src/controllers/billing.controller.ts
```typescript
// Billing and subscriptions
// - Get available plans
// - Get current subscription
// - Create subscription (Stripe)
// - Update subscription (upgrade/downgrade)
// - Cancel subscription
// - Handle Stripe webhooks
// - Get billing history
```

### apps/api/src/controllers/team.controller.ts
```typescript
// Team management
// - List team members
// - Invite team member
// - Accept invitation
// - Remove team member
// - Update member role
// - Get pending invitations
```

### apps/api/src/controllers/settings.controller.ts
```typescript
// Tenant and user settings
// - Get tenant settings
// - Update tenant settings
// - Get user profile
// - Update user profile
// - Change password
// - Delete account
```

### apps/api/src/controllers/admin.controller.ts
```typescript
// SuperAdmin operations
// - List all tenants
// - Get system health
// - Get system metrics
// - Impersonate user
// - Manage plans
// - View all audit logs
```

### apps/api/src/controllers/gateway.controller.ts
```typescript
// Gateway proxy handler
// - Validate tenant and route
// - Check API key authentication
// - Apply rate limiting
// - Check cache
// - Proxy request to backend service
// - Transform request/response
// - Log usage
// - Trigger webhooks
// - Handle errors with circuit breaker
```

## 2. Backend Routes (Priority: HIGH)

Create route files for each controller:
- apps/api/src/routes/service.routes.ts
- apps/api/src/routes/route.routes.ts
- apps/api/src/routes/apiKey.routes.ts
- apps/api/src/routes/analytics.routes.ts
- apps/api/src/routes/webhook.routes.ts
- apps/api/src/routes/alert.routes.ts
- apps/api/src/routes/billing.routes.ts
- apps/api/src/routes/team.routes.ts
- apps/api/src/routes/settings.routes.ts
- apps/api/src/routes/admin.routes.ts
- apps/api/src/routes/gateway.routes.ts
- apps/api/src/routes/logs.routes.ts
- apps/api/src/routes/audit.routes.ts

Each route file should:
- Import controller functions
- Apply appropriate middleware (auth, authorize, validate, tenantIsolation)
- Define routes with proper HTTP methods
- Add Zod validation schemas

## 3. Backend Services (Priority: MEDIUM)

### apps/api/src/services/stripe.service.ts
```typescript
// Stripe integration
// - Create customer
// - Create subscription
// - Update subscription
// - Cancel subscription
// - Handle webhooks
// - Create checkout session
```

### apps/api/src/services/gateway.service.ts
```typescript
// Gateway proxy logic
// - Proxy HTTP request
// - Apply transformations
// - Handle retries
// - Circuit breaker logic
// - Cache management
```

## 4. Worker Application (Priority: MEDIUM)

### apps/worker/package.json
```json
{
  "name": "@gatehub/worker",
  "version": "1.0.0",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "@gatehub/shared": "*",
    "bullmq": "^5.1.5",
    "mongoose": "^8.0.3",
    "redis": "^4.6.11",
    "axios": "^1.6.2",
    "dotenv": "^16.3.1",
    "winston": "^3.11.0"
  }
}
```

### apps/worker/src/processors/logs.processor.ts
```typescript
// Process usage logs
// - Batch insert logs to MongoDB
// - Trigger metrics aggregation
```

### apps/worker/src/processors/metrics.processor.ts
```typescript
// Aggregate metrics
// - Calculate hourly metrics
// - Update aggregated metrics collection
```

### apps/worker/src/processors/alerts.processor.ts
```typescript
// Check alert rules
// - Evaluate alert conditions
// - Send notifications (email, webhook, Slack)
```

### apps/worker/src/processors/webhooks.processor.ts
```typescript
// Dispatch webhooks
// - Send webhook HTTP requests
// - Handle retries
// - Log delivery status
```

### apps/worker/src/processors/emails.processor.ts
```typescript
// Send emails
// - Process email queue
// - Send using nodemailer
// - Handle failures
```

### apps/worker/src/index.ts
```typescript
// Worker entry point
// - Connect to MongoDB and Redis
// - Register all processors
// - Start workers
// - Graceful shutdown
```

### apps/worker/Dockerfile
```dockerfile
# Similar to API Dockerfile
# Multi-stage build for worker
```

### apps/worker/.env.example
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/gatehub
REDIS_URL=redis://localhost:6379
LOG_LEVEL=debug
```

## 5. React Frontend (Priority: HIGH)

### apps/web/package.json
```json
{
  "name": "@gatehub/web",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.2",
    "socket.io-client": "^4.6.0",
    "react-hook-form": "^7.48.2",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.2",
    "recharts": "^2.10.3",
    "framer-motion": "^10.16.16",
    "react-hot-toast": "^2.4.1",
    "lucide-react": "^0.294.0",
    "date-fns": "^2.30.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.1.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.8",
    "tailwindcss": "^3.3.6",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32"
  }
}
```

### Frontend Structure
```
apps/web/src/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   ├── Table.tsx
│   │   ├── Badge.tsx
│   │   └── Spinner.tsx
│   └── charts/
│       ├── LineChart.tsx
│       ├── BarChart.tsx
│       └── PieChart.tsx
├── pages/
│   ├── auth/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── AcceptInvitation.tsx
│   ├── dashboard/
│   │   └── Dashboard.tsx
│   ├── services/
│   │   ├── ServicesList.tsx
│   │   └── ServiceForm.tsx
│   ├── routes/
│   │   ├── RoutesList.tsx
│   │   └── RouteForm.tsx
│   ├── api-keys/
│   │   ├── ApiKeysList.tsx
│   │   └── ApiKeyForm.tsx
│   ├── analytics/
│   │   └── Analytics.tsx
│   ├── logs/
│   │   └── LogsExplorer.tsx
│   ├── alerts/
│   │   ├── AlertsList.tsx
│   │   └── AlertForm.tsx
│   ├── webhooks/
│   │   ├── WebhooksList.tsx
│   │   └── WebhookForm.tsx
│   ├── billing/
│   │   └── Billing.tsx
│   ├── team/
│   │   └── Team.tsx
│   ├── settings/
│   │   └── Settings.tsx
│   └── admin/
│       └── AdminPanel.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useTheme.ts
│   ├── useSocket.ts
│   └── useApi.ts
├── services/
│   ├── api.ts
│   ├── auth.service.ts
│   ├── service.service.ts
│   ├── route.service.ts
│   └── analytics.service.ts
├── context/
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
├── utils/
│   ├── cn.ts
│   └── formatters.ts
├── App.tsx
├── main.tsx
└── index.css
```

### Key Frontend Files

#### apps/web/src/App.tsx
- React Router setup
- Protected routes
- Theme provider
- Auth provider
- Toast notifications

#### apps/web/src/services/api.ts
- Axios instance with interceptors
- Token refresh logic
- Error handling

#### apps/web/src/context/AuthContext.tsx
- Authentication state management
- Login/logout functions
- User data

#### apps/web/src/context/ThemeContext.tsx
- Dark/light mode toggle
- LocalStorage persistence

#### apps/web/tailwind.config.js
```javascript
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {...},
        secondary: {...}
      }
    }
  }
}
```

#### apps/web/Dockerfile
```dockerfile
# Multi-stage build for React app
FROM node:20-alpine AS builder
# Build steps...
FROM nginx:alpine AS runner
# Serve with nginx
```

## 6. API Documentation (Priority: MEDIUM)

### docs/openapi.yaml
- Complete OpenAPI 3.0 specification
- All endpoints documented
- Request/response schemas
- Authentication schemes

### docs/postman-collection.json
- Postman collection with all endpoints
- Example requests
- Environment variables
- Pre-request scripts for auth

## 7. Testing (Priority: LOW)

### apps/api/src/__tests__/
- Unit tests for controllers
- Integration tests for routes
- E2E tests for gateway

### apps/web/src/__tests__/
- Component tests
- Integration tests
- E2E tests with Playwright

## Implementation Priority

1. **Phase 1 (Critical)**: Gateway controller + routes
2. **Phase 2 (High)**: Service, Route, API Key controllers + routes
3. **Phase 3 (High)**: Analytics, Logs controllers + routes
4. **Phase 4 (Medium)**: Worker processors
5. **Phase 5 (High)**: React frontend (all pages)
6. **Phase 6 (Medium)**: Remaining controllers (Webhook, Alert, Billing, Team, Settings, Admin)
7. **Phase 7 (Low)**: API documentation
8. **Phase 8 (Low)**: Tests

## Quick Start Commands

```bash
# After creating all files:

# 1. Install dependencies
npm install

# 2. Build shared package
cd packages/shared && npm run build

# 3. Start with Docker
docker-compose up -d

# 4. Seed database
npm run seed

# 5. Access application
# Frontend: http://localhost:3000
# API: http://localhost:5000
```

## Notes

- All controllers should follow the same pattern as auth.controller.ts
- All routes should use appropriate middleware
- Frontend components should be reusable and follow Tailwind best practices
- Use TypeScript strictly (no `any` types)
- Add proper error handling everywhere
- Log important actions for debugging
- Cache frequently accessed data in Redis
- Use BullMQ for all async operations

## Need Help?

Refer to the existing files as templates:
- Controller: apps/api/src/controllers/auth.controller.ts
- Routes: apps/api/src/routes/auth.routes.ts
- Model: apps/api/src/models/User.ts
- Service: apps/api/src/services/email.service.ts
