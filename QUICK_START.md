# GateHub Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- [ ] Node.js 20+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Docker installed (`docker --version`)
- [ ] Docker Compose installed (`docker-compose --version`)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install API dependencies
cd apps/api
npm install
cd ../..

# Install shared package dependencies
cd packages/shared
npm install
cd ../..
```

### 2. Build Shared Package

```bash
cd packages/shared
npm run build
cd ../..
```

### 3. Set Up Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and update these values:
# - JWT_SECRET (change to a random 32+ character string)
# - JWT_REFRESH_SECRET (change to a different random 32+ character string)
# - SMTP_USER (your email for sending emails)
# - SMTP_PASSWORD (your email app password)
# - STRIPE_SECRET_KEY (optional, for billing features)
```

### 4. Start Services with Docker

```bash
# Start all services (MongoDB, Redis, API, Worker, Web)
docker-compose up -d

# Check if services are running
docker-compose ps

# View logs
docker-compose logs -f
```

### 5. Wait for Services to Be Healthy

```bash
# Wait about 30 seconds for MongoDB and Redis to be ready
# You can check with:
docker-compose ps
```

### 6. Seed the Database

```bash
# Run the seed script
npm run seed

# IMPORTANT: Save the API key that's printed!
# It will look like: gh_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 7. Test the System

#### Test Authentication

```bash
# Register a new tenant
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "firstName": "Test",
    "lastName": "User",
    "tenantName": "Test Company",
    "tenantSlug": "testco"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@acme.com",
    "password": "Owner123!@#"
  }'
```

#### Test API Gateway

```bash
# Replace <API_KEY> with the key from seed output
export API_KEY="gh_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# Get all posts
curl -X GET http://localhost:5000/gateway/acme/get-posts \
  -H "X-API-Key: $API_KEY"

# Get a specific post
curl -X GET http://localhost:5000/gateway/acme/get-post/1 \
  -H "X-API-Key: $API_KEY"

# Create a post
curl -X POST http://localhost:5000/gateway/acme/create-post \
  -H "X-API-Key: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Post",
    "body": "This is a test post",
    "userId": 1
  }'
```

## Default Credentials

### SuperAdmin
- **Email**: admin@gatehub.io
- **Password**: Admin123!@#
- **Access**: Full system access

### Demo Tenant: Acme Corporation

**Owner:**
- **Email**: owner@acme.com
- **Password**: Owner123!@#
- **Access**: Full tenant access

**Developer:**
- **Email**: dev@acme.com
- **Password**: Dev123!@#
- **Access**: Developer access

## Accessing Services

- **API Server**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **Frontend** (when built): http://localhost:3000
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379

## Useful Commands

### Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f api

# Restart a service
docker-compose restart api

# Rebuild and start
docker-compose up -d --build

# Remove all data (WARNING: Deletes database!)
docker-compose down -v
```

### Development Commands

```bash
# Run API in development mode (without Docker)
cd apps/api
npm run dev

# Build API for production
cd apps/api
npm run build

# Run seed script
npm run seed

# Build shared package
cd packages/shared
npm run build
```

### MongoDB Commands

```bash
# Connect to MongoDB
docker exec -it gatehub-mongodb mongosh gatehub

# View collections
show collections

# Count documents
db.tenants.countDocuments()
db.users.countDocuments()
db.apikeys.countDocuments()

# Find all tenants
db.tenants.find().pretty()

# Find all users
db.users.find().pretty()
```

### Redis Commands

```bash
# Connect to Redis
docker exec -it gatehub-redis redis-cli

# View all keys
KEYS *

# Get a value
GET tenant:slug:acme

# Clear all data (WARNING!)
FLUSHALL
```

## Troubleshooting

### Services Won't Start

```bash
# Check if ports are already in use
netstat -ano | findstr :5000
netstat -ano | findstr :3000
netstat -ano | findstr :27017
netstat -ano | findstr :6379

# If ports are in use, stop the conflicting services or change ports in docker-compose.yml
```

### MongoDB Connection Issues

```bash
# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb

# If still failing, remove volume and restart
docker-compose down -v
docker-compose up -d
```

### API Key Not Working

```bash
# Make sure you're using the full key from seed output
# The key should start with: gh_live_

# Check if API key exists in database
docker exec -it gatehub-mongodb mongosh gatehub
db.apikeys.find().pretty()
```

### Rate Limiting Issues

```bash
# Check Redis connection
docker exec -it gatehub-redis redis-cli PING

# View rate limit keys
docker exec -it gatehub-redis redis-cli KEYS "ratelimit:*"

# Clear rate limits
docker exec -it gatehub-redis redis-cli FLUSHDB
```

## Next Steps

1. **Explore the API**
   - Try different endpoints
   - Test rate limiting (make 100+ requests)
   - Test caching (make same GET request twice)

2. **Build Additional Features**
   - Follow FILE_GENERATION_GUIDE.md
   - Create remaining controllers
   - Build React frontend

3. **Customize**
   - Add your own services and routes
   - Configure rate limits
   - Set up webhooks
   - Create alert rules

4. **Deploy**
   - Set up production environment variables
   - Configure SSL/TLS
   - Set up monitoring
   - Configure backups

## Support

If you encounter issues:
1. Check the logs: `docker-compose logs -f`
2. Verify environment variables in `.env`
3. Ensure all services are healthy: `docker-compose ps`
4. Check the troubleshooting section above

## Resources

- **README.md**: Complete documentation
- **PROJECT_SUMMARY.md**: What's been built
- **FILE_GENERATION_GUIDE.md**: How to build remaining features
- **IMPLEMENTATION.md**: Technical details

---

**Happy coding! 🚀**
