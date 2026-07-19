# RoadPulse Backend - Setup & Deployment Guide

## 📋 Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Database Setup](#database-setup)
3. [Environment Configuration](#environment-configuration)
4. [Running the Server](#running-the-server)
5. [Testing](#testing)
6. [Production Deployment](#production-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Local Development Setup

### Prerequisites
- **Node.js** >= 16.0.0 ([Download](https://nodejs.org/))
- **npm** >= 8.0.0 (comes with Node.js)
- **PostgreSQL** >= 12 ([Download](https://www.postgresql.org/download/))
- **OpenAI API Key** ([Get here](https://platform.openai.com/api-keys))

### Step 1: Install Dependencies

```bash
cd roadpulse-backend
npm install
```

Expected output shows all dependencies installed:
```
added X packages in Xs
```

### Step 2: Verify Installation

```bash
npm --version
node --version
```

---

## Database Setup

### Step 1: Create PostgreSQL Database

Using psql:
```bash
psql -U postgres

# In psql prompt:
CREATE DATABASE roadpulse;
\q
```

Or using createdb command:
```bash
createdb -U postgres roadpulse
```

### Step 2: Apply Initial Schema

```bash
psql -U postgres -d roadpulse -f roadpulse_schema.sql
```

This creates:
- reports table
- clusters table
- departments table with reference data
- ward_stats view

### Step 3: Apply Migration

```bash
psql -U postgres -d roadpulse -f 002_add_ai_columns.sql
```

This adds:
- reports.needs_review (BOOLEAN)
- clusters.ai_reasoning (TEXT)

### Step 4: Verify Database

```bash
psql -U postgres -d roadpulse

# In psql prompt:
\dt                    # List tables
\dv                    # List views
SELECT * FROM departments;  # Verify reference data
\q
```

---

## Environment Configuration

### Step 1: Create .env File

```bash
cp .env.example .env
```

### Step 2: Edit .env

```bash
# Using nano
nano .env

# Or using your editor
# Edit the following values:
```

**Required:**
```env
# Database connection
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/roadpulse

# OpenAI API (get from https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-your-actual-api-key-here

# Environment
NODE_ENV=development

# Server port
PORT=3000
```

### Step 3: Save and Verify

```bash
# Verify file was created
cat .env

# Make sure you don't accidentally commit it
echo ".env" >> .gitignore
```

---

## Running the Server

### Development Mode (with hot reload)

```bash
npm run dev
```

Expected output:
```
🚀 RoadPulse API server running on port 3000
Health check: http://localhost:3000/health
```

### Production Mode

```bash
# Build TypeScript
npm run build

# Start compiled server
npm start
```

### Verify Server is Running

```bash
# In a new terminal, test health endpoint:
curl http://localhost:3000/health

# Expected response:
{"status":"ok"}
```

---

## Testing

### Manual API Testing

#### 1. Create a Test Report

```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "photo_url": "https://via.placeholder.com/400x300?text=Pothole",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Test pothole report",
    "reporter_id": "test_user_1"
  }'
```

Expected: 201 response with report data

#### 2. Get All Reports

```bash
curl http://localhost:3000/api/reports
```

Expected: 200 response with array of reports

#### 3. Get Filtered Reports

```bash
curl "http://localhost:3000/api/reports?category=pothole&status=open"
```

#### 4. Get Clusters

```bash
curl http://localhost:3000/api/clusters
```

#### 5. Update Report Status

```bash
# Replace {ID} with actual report ID from step 1
curl -X PATCH http://localhost:3000/api/reports/{ID}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

#### 6. Check Ward Stats

```bash
curl http://localhost:3000/api/wards/stats
```

#### 7. Escalate Old Reports

```bash
curl -X POST http://localhost:3000/api/escalate-check \
  -H "Content-Type: application/json" \
  -d '{"days_old": 60}'
```

### Using Postman

1. Open Postman
2. Import the following endpoints:

**Collection:**
```json
{
  "info": {
    "name": "RoadPulse API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Report",
      "request": {
        "method": "POST",
        "url": "http://localhost:3000/api/reports",
        "body": {
          "mode": "raw",
          "raw": "{\"category\": \"pothole\", \"photo_url\": \"https://via.placeholder.com/400\", \"latitude\": 28.6139, \"longitude\": 77.2090}"
        }
      }
    }
  ]
}
```

---

## Production Deployment

### Option 1: Traditional Server (AWS EC2, DigitalOcean, etc.)

#### 1. Build Application

```bash
npm run build
```

Creates `dist/` directory with compiled JavaScript.

#### 2. Set Production Environment

```bash
export NODE_ENV=production
export OPENAI_API_KEY=your_production_key
export DATABASE_URL=your_production_database_url
export PORT=3000
```

#### 3. Run with Process Manager (PM2)

```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start dist/index.js --name "roadpulse-api"

# View logs
pm2 logs roadpulse-api

# Restart on reboot
pm2 startup
pm2 save
```

#### 4. Configure Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name api.roadpulse.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 5. Enable HTTPS (Let's Encrypt)

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d api.roadpulse.com
```

### Option 2: Docker Deployment

#### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "dist/index.js"]
```

#### 2. Build Image

```bash
docker build -t roadpulse-api:latest .
```

#### 3. Run Container

```bash
docker run -d \
  -e DATABASE_URL=postgresql://... \
  -e OPENAI_API_KEY=sk-... \
  -p 3000:3000 \
  --name roadpulse-api \
  roadpulse-api:latest
```

### Option 3: Heroku Deployment

#### 1. Create Procfile

```
web: node dist/index.js
```

#### 2. Deploy

```bash
heroku login
heroku create roadpulse-api
heroku addons:create heroku-postgresql:standard-0
heroku config:set OPENAI_API_KEY=sk-...
git push heroku main
```

---

## Monitoring

### Check Server Health

```bash
# Check process status
ps aux | grep node

# Check logs
npm run dev 2>&1 | tee server.log

# Monitor resource usage
top -p $(pgrep -f "node dist/index.js")
```

### Database Health

```bash
# Connect to database
psql -d roadpulse

# Check table sizes
SELECT schemaname, tablename, 
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) 
FROM pg_tables 
WHERE schemaname NOT IN ('pg_catalog', 'information_schema');

# Check for slow queries
SELECT * FROM pg_stat_statements 
WHERE calls > 100 
ORDER BY mean_time DESC;
```

---

## Troubleshooting

### Issue: "Cannot find module 'pg'"

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: "ECONNREFUSED - Database connection failed"

**Check:**
```bash
# Verify PostgreSQL is running
psql -U postgres -d roadpulse -c "SELECT 1"

# Verify DATABASE_URL in .env
cat .env | grep DATABASE_URL

# Try connecting directly
psql postgresql://postgres:password@localhost:5432/roadpulse
```

### Issue: "401 Unauthorized - OpenAI API Key invalid"

**Solution:**
```bash
# Verify API key
grep OPENAI_API_KEY .env

# Check key is valid at https://platform.openai.com/api-keys
# Ensure key has proper permissions
# Regenerate key if needed
```

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Issue: "TypeScript compilation errors"

**Solution:**
```bash
# Type check
npm run type-check

# Check specific file
npx tsc src/app.ts --noEmit
```

### Issue: "OpenAI API rate limit exceeded"

**Solution:**
```bash
# Check current usage
# Visit https://platform.openai.com/account/billing/overview

# Implement rate limiting
# Add exponential backoff in reportService.ts
# Consider batch processing
```

---

## Performance Tuning

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX idx_reports_category ON reports(category);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_clusters_category ON clusters(category);
CREATE INDEX idx_reports_created ON reports(created_at);
```

### Node.js Optimization

```bash
# Set Node memory limit
export NODE_OPTIONS=--max-old-space-size=2048
npm start
```

### Caching Layer (Optional)

```bash
# Install Redis
npm install redis

# Use in reportService.ts for department assignments
# Cache GPT-4o-mini responses for similar categories
```

---

## Backup & Recovery

### Database Backup

```bash
# Full backup
pg_dump -U postgres roadpulse > roadpulse_backup.sql

# Backup with compression
pg_dump -U postgres -Fc roadpulse > roadpulse_backup.dump
```

### Database Restore

```bash
# From SQL backup
psql -U postgres roadpulse < roadpulse_backup.sql

# From compressed backup
pg_restore -U postgres -d roadpulse roadpulse_backup.dump
```

---

## Security Checklist

- [ ] Change default PostgreSQL password
- [ ] Use strong OpenAI API key
- [ ] Enable HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Use environment variables for secrets
- [ ] Add rate limiting middleware
- [ ] Enable CORS properly
- [ ] Add request validation
- [ ] Set up monitoring/alerting

---

## Next Steps

1. Test all endpoints thoroughly
2. Set up CI/CD pipeline
3. Configure monitoring
4. Set up automated backups
5. Plan scaling strategy
6. Add authentication layer
7. Implement caching
8. Set up logging aggregation
9. Plan disaster recovery
10. Document deployment procedures

---

## Support & Resources

- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Express.js Docs**: https://expressjs.com/
- **OpenAI API Docs**: https://platform.openai.com/docs/
- **Node.js Best Practices**: https://nodejs.org/en/docs/guides/nodejs-performance/

