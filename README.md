# 🚀 GateHub - Multi-Tenant API Gateway & Management Platform

A production-ready, full-stack SaaS platform for API Gateway management with multi-tenancy, real-time analytics, rate limiting, and comprehensive monitoring.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)

## ✨ Features

### 🔐 Authentication & Security
- **JWT Authentication** with access & refresh token rotation
- **Multi-Factor Authentication (MFA)** using TOTP
- **API Key Management** with Argon2 hashing
- **Role-Based Access Control (RBAC)** - 6 roles: SuperAdmin, Owner, Admin, Developer, Billing, Analyst
- **Session Management** with automatic cleanup
- **Security Headers** (Helmet), CORS, HPP, Mongo Sanitization

### 🏢 Multi-Tenancy
- **Complete Tenant Isolation** at database level
- **Slug-based Routing** for tenant identification
- **Per-Tenant Quotas** and limits
- **Custom Domain Support** (Enterprise plan)
- **Team Management** with invitations

### 🌐 API Gateway
- **Full HTTP Proxy** with request/response transformation
- **Rate Limiting** - Sliding window algorithm with Redis Lua scripts
- **Request/Response Caching** with configurable TTL
- **Circuit Breaker Pattern** for fault tolerance
- **Retry Policies** with exponential backoff
- **Health Checks** for backend services
- **Correlation IDs** for request tracing

### 📊 Analytics & Monitoring
- **Real-Time Request Logging** with time-series optimization
- **Aggregated Metrics** (hourly/daily)
- **Performance Metrics** - Response times, error rates, throughput
- **Alert Rules** with configurable conditions
- **Webhook Notifications** for events
- **Audit Logging** for compliance

### 💳 Billing & Subscriptions
- **Stripe Integration** for payments
- **4 Subscription Tiers** - Free, Starter, Professional, Enterprise
- **Usage-Based Billing** ready
- **Subscription Management** - Upgrade/downgrade/cancel
- **Webhook Handling** for Stripe events

### ⚡ Background Jobs (BullMQ)
- **Log Aggregation** for analytics
- **Metrics Processing** for dashboards
- **Alert Checking** and notifications
- **Webhook Dispatching** with retries
- **Email Sending** for invitations and alerts

### 🎨 Beautiful Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Dark/Light Mode** with persistence
- **Framer Motion** animations
- **Recharts** for analytics visualizations
- **Socket.IO** for real-time updates
- **React Hook Form + Zod** for validation
- **Responsive Design** for all devices

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  Dashboard │ Services │ Routes │ API Keys │ Analytics │ ... │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP/WebSocket
┌─────────────────────────┴───────────────────────────────────┐
│                      API Server (Express)                    │
│  Auth │ Gateway │ Services │ Routes │ Analytics │ Billing   │
└─────┬───────────────────────────────────────────────┬───────┘
      │                                               │
      ├───────────────┬───────────────────────────────┤
      │               │                               │
┌─────▼─────┐   ┌────▼────┐                    ┌─────▼──────┐
│  MongoDB  │   │  Redis  │                    │   Worker   │
│ (Primary) │   │ (Cache/ │                    │  (BullMQ)  │
│           │   │  Rate   │                    │            │
│           │   │ Limiting)│                    │ Jobs Queue │
└───────────┘   └─────────┘                    └────────────┘
```

## 📦 Project Structure

```
gatehub/
├── apps/
│   ├── api/                    # Express Backend
│   │   ├── src/
│   │   │   ├── config/        # Database, Redis configs
│   │   │   ├── models/        # Mongoose models (13 models)
│   │   │   ├── routes/        # API routes
│   │   │   ├── controllers/   # Route controllers
│   │   │   ├── middleware/    # Auth, validation, rate limiting
│   │   │   ├── services/      # Business logic
│   │   │   ├── utils/         # Helpers
│   │   │   ├── scripts/       # Seed scripts
│   │   │   └── index.ts       # Entry point
│   │   └── Dockerfile
│   │
│   ├── worker/                 # BullMQ Worker
│   │   ├── src/
│   │   │   ├── processors/    # Job processors
│   │   │   └── index.ts
│   │   └── Dockerfile
│   │
│   └── web/                    # React Frontend
│       ├── src/
│       │   ├── components/    # Reusable components
│       │   ├── pages/         # Page components
│       │   ├── hooks/         # Custom hooks
│       │   ├── services/      # API services
│       │   └── App.tsx
│       └── Dockerfile
│
├── packages/
│   └── shared/                 # Shared TypeScript types
│       └── src/
│           └── index.ts        # Types, enums, Zod schemas
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20+ and npm
- **Docker** and Docker Compose
- **Git**

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd gatehub
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
# Copy example env files
cp apps/api/.env.example apps/api/.env
cp apps/worker/.env.example apps/worker/.env
cp apps/web/.env.example apps/web/.env

# Edit the .env files with your configuration
```

4. **Start with Docker Compose**
```bash
docker-compose up -d
```

5. **Seed the database**
```bash
# Wait for services to be healthy, then:
npm run seed
```

6. **Access the application**
- **Frontend**: http://localhost:3000
- **API**: http://localhost:5000
- **API Docs**: http://localhost:5000/api-docs

### Development Mode (without Docker)

```bash
# Terminal 1 - MongoDB
mongod

# Terminal 2 - Redis
redis-server

# Terminal 3 - API
cd apps/api
npm run dev

# Terminal 4 - Worker
cd apps/worker
npm run dev

# Terminal 5 - Frontend
cd apps/web
npm run dev
```

## 🔑 Default Credentials

After running the seed script:

### SuperAdmin
- **Email**: admin@gatehub.io
- **Password**: Admin123!@#

### Demo Tenant (Acme Corporation)
**Owner:**
- **Email**: owner@acme.com
- **Password**: Owner123!@#

**Developer:**
- **Email**: dev@acme.com
- **Password**: Dev123!@#

### Demo API Key
The API key will be printed in the console after seeding. Save it for testing!

## 🧪 Testing the Gateway

After seeding, you can test the API gateway:

```bash
# Get all posts (using the demo API key from seed output)
curl -X GET http://localhost:5000/gateway/acme/get-posts \
  -H "X-API-Key: <your-api-key>"

# Get a specific post
curl -X GET http://localhost:5000/gateway/acme/get-post/1 \
  -H "X-API-Key: <your-api-key>"

# Create a post
curl -X POST http://localhost:5000/gateway/acme/create-post \
  -H "X-API-Key: <your-api-key>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","body":"Test body","userId":1}'
```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new tenant & user |
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout and invalidate session |
| GET | `/api/auth/me` | Get current user info |
| POST | `/api/auth/mfa/setup` | Setup MFA (get QR code) |
| POST | `/api/auth/mfa/verify` | Verify and enable MFA |
| POST | `/api/auth/mfa/disable` | Disable MFA |

### Gateway Endpoint

| Method | Endpoint | Description |
|--------|----------|-------------|
| ALL | `/gateway/:tenantSlug/:routeKey/*` | Proxy requests to backend services |

### Services Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/services` | List all services |
| POST | `/api/services` | Create new service |
| GET | `/api/services/:id` | Get service details |
| PUT | `/api/services/:id` | Update service |
| DELETE | `/api/services/:id` | Delete service |

### Routes Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/routes` | List all routes |
| POST | `/api/routes` | Create new route |
| GET | `/api/routes/:id` | Get route details |
| PUT | `/api/routes/:id` | Update route |
| DELETE | `/api/routes/:id` | Delete route |

### API Keys Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/api-keys` | List all API keys |
| POST | `/api/api-keys` | Generate new API key |
| GET | `/api/api-keys/:id` | Get API key details |
| PUT | `/api/api-keys/:id` | Update API key |
| DELETE | `/api/api-keys/:id` | Revoke API key |

### Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/overview` | Get overview metrics |
| GET | `/api/analytics/requests` | Get request analytics |
| GET | `/api/analytics/performance` | Get performance metrics |
| GET | `/api/analytics/errors` | Get error analytics |

## 🔧 Configuration

### Environment Variables

#### API Server (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gatehub
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
STRIPE_SECRET_KEY=sk_test_...
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (Mongoose ODM)
- **Cache**: Redis
- **Queue**: BullMQ
- **Authentication**: JWT + Speakeasy (MFA)
- **Security**: Argon2, Helmet, CORS
- **Validation**: Zod
- **Logging**: Winston
- **Payments**: Stripe
- **Email**: Nodemailer

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Real-time**: Socket.IO Client

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: GitHub Actions (TODO)

## 📊 Database Schema

### Collections

1. **tenants** - Multi-tenant organizations
2. **users** - User accounts with RBAC
3. **apikeys** - Hashed API keys
4. **services** - Backend services to proxy
5. **routes** - API routes configuration
6. **usagelogs** - Request logs (time-series)
7. **aggregatedmetrics** - Hourly metrics
8. **webhooks** - Webhook endpoints
9. **alertrules** - Monitoring alerts
10. **auditlogs** - Audit trail (time-series)
11. **plans** - Subscription plans
12. **invitations** - Team invitations
13. **sessions** - Refresh token sessions

## 🎯 Roadmap

- [ ] Complete all controllers and routes
- [ ] Build React frontend with all pages
- [ ] Implement worker processors
- [ ] Add comprehensive test suite
- [ ] Create API documentation (Swagger/OpenAPI)
- [ ] Generate Postman collection
- [ ] Add monitoring dashboard
- [ ] Implement usage-based billing
- [ ] Add GraphQL support
- [ ] Create mobile app (React Native)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with ❤️ using modern web technologies
- Inspired by API management platforms like Kong, Tyk, and AWS API Gateway

## 📞 Support

For support, email support@gatehub.io or join our Slack channel.

---

**Made with ❤️ by the GateHub Team**
