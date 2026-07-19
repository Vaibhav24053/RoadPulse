# RoadPulse Backend - Quick Start Guide

## ✅ What Was Built

A **complete, production-ready backend** for RoadPulse with:
- ✅ 6 REST API endpoints
- ✅ AI-powered photo validation & department routing (GPT-4o-mini)
- ✅ Automatic geospatial clustering (Haversine algorithm)
- ✅ PostgreSQL integration with migrations
- ✅ Error handling & validation
- ✅ Type-safe TypeScript implementation

---

## 📦 Files Overview

### Core Backend (src/)
```
src/
├── config/
│   ├── database.ts      - PostgreSQL connection pool
│   └── openai.ts        - OpenAI API client initialization
├── routes/
│   ├── reports.ts       - POST/GET reports, PATCH status
│   ├── clusters.ts      - GET clusters (map data)
│   ├── escalation.ts    - POST escalate-check (60+ days)
│   └── wards.ts         - GET ward statistics
├── services/
│   └── reportService.ts - All business logic (AI, clustering, DB ops)
├── utils/
│   ├── haversine.ts     - Distance calculation (lat/long)
│   └── image.ts         - Base64 image validation
├── app.ts               - Express app setup
└── index.ts             - Server entry point
```

### Configuration Files
```
.env.example                   - Template for environment variables
package.json                   - All npm dependencies
tsconfig.json                  - TypeScript compiler options
002_add_ai_columns.sql         - Migration (needs_review, ai_reasoning)
roadpulse_schema.sql           - Initial schema (from previous step)
```

---

## 🚀 Setup in 5 Steps

### 1️⃣ Install Dependencies
```bash
npm install
```

### 2️⃣ Setup Database
```bash
# Create database
createdb roadpulse

# Apply schema
psql -d roadpulse -f roadpulse_schema.sql

# Apply migrations
psql -d roadpulse -f 002_add_ai_columns.sql
```

### 3️⃣ Configure Environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/roadpulse
OPENAI_API_KEY=sk-your-api-key-here
NODE_ENV=development
PORT=3000
```

### 4️⃣ Start Server
```bash
npm run dev
```

Output:
```
🚀 RoadPulse API server running on port 3000
Health check: http://localhost:3000/health
```

### 5️⃣ Test an Endpoint
```bash
curl http://localhost:3000/health
# Response: {"status":"ok"}
```

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| **POST** | `/api/reports` | Create report (with AI validation & clustering) |
| **GET** | `/api/reports` | List reports (filters: category, status, ward) |
| **PATCH** | `/api/reports/:id/status` | Update report status |
| **GET** | `/api/clusters` | List clusters (for map view) |
| **POST** | `/api/escalate-check` | Escalate reports >60 days old |
| **GET** | `/api/wards/stats` | Ward aggregated statistics |

---

## 📝 Example API Calls

### 1. Create a Report
```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "photo_url": "https://example.com/image.jpg",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Large pothole on main road",
    "reporter_id": "user123"
  }'
```

**What happens behind the scenes:**
1. GPT-4o-mini validates photo matches "pothole" category
2. Haversine algorithm checks for existing pothole clusters within 150m
3. If found: attaches report to cluster, increments counter
4. If not found: creates new cluster
5. GPT-4o-mini assigns department and generates routing reason
6. Returns full report with cluster + department info

### 2. List Open Potholes
```bash
curl "http://localhost:3000/api/reports?category=pothole&status=open"
```

### 3. View Map Clusters
```bash
curl http://localhost:3000/api/clusters
```

Returns: All clusters with center coordinates, report counts, departments, AI reasoning

### 4. Update Report to "In Progress"
```bash
curl -X PATCH http://localhost:3000/api/reports/{reportId}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

### 5. Resolve a Report
```bash
curl -X PATCH http://localhost:3000/api/reports/{reportId}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "resolved"}'
```

(Automatically sets `resolved_at` timestamp)

### 6. Get Ward Statistics
```bash
curl http://localhost:3000/api/wards/stats
```

Returns: Complaints per ward, resolution rates, pending >60 days, etc.

### 7. Escalate Old Reports (Manual Trigger)
```bash
curl -X POST http://localhost:3000/api/escalate-check
```

Finds all open reports >60 days old and marks as "escalated"

---

## 🤖 AI Features Explained

### Photo Validation
- **When:** Every time a report is created with a photo
- **How:** Sends image to GPT-4o-mini vision API
- **Returns:** Confidence (0-100%) + reasoning
- **Action:** If confidence < 50%, sets `needs_review = true`

Example:
```json
{
  "confidence": 87,
  "reasoning": "Image clearly shows pavement damage consistent with pothole"
}
```

### Department Assignment
- **When:** After a report is clustered
- **How:** GPT-4o-mini analyzes category + departments' category_mappings
- **Returns:** Department ID + routing reason
- **Action:** Saves reason to `clusters.ai_reasoning`

Example:
```json
{
  "department_id": "550e8400-e29b-41d4-a716-446655440002",
  "reason": "Routed to Municipal Road Department due to pothole category and clustering with existing reports in this area"
}
```

---

## 🗺️ Clustering Algorithm

**Goal:** Group similar reports together to avoid duplicate work

**How it works:**
1. Report comes in at coordinates (lat, lng)
2. Query all existing open clusters of same category
3. For each cluster, calculate distance using Haversine formula
4. If any cluster is ≤150m away → attach report
5. Otherwise → create new cluster

**Distance Formula:** Haversine (accounts for Earth's curvature)

```
d = 2 * R * arcsin(sqrt(sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlon/2)))
```

---

## 📊 Database Schema

### Main Tables
```sql
CREATE TABLE departments (
  id UUID PRIMARY KEY,
  name VARCHAR(255),                    -- "Traffic Police", etc.
  category_mapping text[]               -- Which categories route to this dept
);

CREATE TABLE clusters (
  id UUID PRIMARY KEY,
  category report_category,             -- pothole, waterlogging, etc.
  center_latitude DECIMAL,
  center_longitude DECIMAL,
  report_count INTEGER,                 -- How many reports in this cluster
  status report_status,                 -- open, in_progress, resolved, escalated
  department_assigned UUID,
  ward VARCHAR(255),
  ai_reasoning TEXT,                    -- AI-generated routing explanation
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE reports (
  id UUID PRIMARY KEY,
  category report_category,
  photo_url TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  description TEXT,
  status report_status,
  department_assigned UUID,
  cluster_id UUID,
  reporter_id TEXT,                     -- Optional (nullable for anonymous)
  needs_review BOOLEAN,                 -- Flag if photo confidence < 50%
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  resolved_at TIMESTAMP                 -- When marked as resolved
);

CREATE VIEW ward_stats AS
  SELECT ward, total_complaints, resolved_complaints, avg_resolution_days, pending_over_60_days
  FROM clusters JOIN reports ...
```

---

## 🔍 Query Examples

### Find reports in a specific ward
```sql
SELECT r.* FROM reports r
JOIN clusters c ON r.cluster_id = c.id
WHERE c.ward = 'North Delhi' AND r.status = 'open';
```

### Get all pothole clusters assigned to Traffic Police
```sql
SELECT c.* FROM clusters c
JOIN departments d ON c.department_assigned = d.id
WHERE c.category = 'pothole' AND d.name = 'Traffic Police';
```

### Find reports that need review (low confidence photo)
```sql
SELECT * FROM reports WHERE needs_review = true;
```

### Find reports open for >60 days
```sql
SELECT * FROM reports
WHERE status IN ('open', 'in_progress')
AND (CURRENT_TIMESTAMP - created_at) > INTERVAL '60 days';
```

---

## ⚙️ Advanced Configuration

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# OpenAI
OPENAI_API_KEY=sk-...

# Server
NODE_ENV=development|production
PORT=3000
```

### TypeScript Build
```bash
# Check for type errors
npm run type-check

# Build to dist/
npm run build

# Run compiled code
npm start
```

### Development
```bash
# Run with hot reload
npm run dev

# Both run ts-node src/index.ts
```

---

## 📖 File Structure Details

### `src/config/database.ts`
Exports a PostgreSQL connection pool. Provides `query()` and `getClient()` functions.

### `src/config/openai.ts`
Initializes OpenAI client with API key from environment. Handles authentication.

### `src/services/reportService.ts`
Main business logic:
- `validatePhotoCategory()` — GPT-4o-mini vision validation
- `findNearbyCluster()` — Haversine search within 150m
- `getDepartmentAssignment()` — GPT-4o-mini routing logic
- `createReport()` — Orchestrates the full workflow
- `getReports()` — Query with filters
- `updateReportStatus()` — Status transitions
- `escalateOldReports()` — >60 day auto-escalation

### `src/routes/reports.ts`
Implements:
- `POST /api/reports` — Create with validation
- `GET /api/reports` — Query with filters
- `PATCH /api/reports/:id/status` — Update status

### `src/routes/clusters.ts`
Implements:
- `GET /api/clusters` — Map data with aggregations

### `src/routes/escalation.ts`
Implements:
- `POST /api/escalate-check` — Manual escalation trigger

### `src/routes/wards.ts`
Implements:
- `GET /api/wards/stats` — Aggregated statistics view

---

## 🧪 Testing Workflow

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Create Test Report
```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "photo_url": "https://example.com/pothole.jpg",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Test pothole"
  }'
```

### 3. List Reports
```bash
curl http://localhost:3000/api/reports
```

### 4. View Clusters
```bash
curl http://localhost:3000/api/clusters
```

### 5. Update Status
Copy report ID from step 2, then:
```bash
curl -X PATCH http://localhost:3000/api/reports/{id}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "resolved"}'
```

---

## 🐛 Troubleshooting

### "Cannot find module 'express'"
```bash
npm install
```

### "OPENAI_API_KEY not found"
```bash
# Check .env file exists and has OPENAI_API_KEY=sk-...
cat .env
```

### "Connection refused" (PostgreSQL)
```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"
```

### "Invalid category" error
Valid categories: `pothole`, `waterlogging`, `accident`, `signal_failure`, `blocked_road`

### "Photo validation failed"
- Ensure photo_url is valid HTTP URL or
- Ensure base64_image includes MIME type: `data:image/jpeg;base64,...`

---

## 📈 Production Deployment

### Build for Production
```bash
npm run build
# Creates dist/ folder with compiled JavaScript
```

### Start Production Server
```bash
npm start
# Runs dist/index.js
```

### Environment
```env
NODE_ENV=production
DATABASE_URL=postgresql://prod_user:prod_pass@prod_host:5432/prod_db
OPENAI_API_KEY=sk-prod-key-here
PORT=3000
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

---

## ✅ Implementation Checklist

- [x] PostgreSQL schema created
- [x] Database migrations defined
- [x] Express server setup
- [x] TypeScript configuration
- [x] All 6 API endpoints
- [x] OpenAI GPT-4o-mini integration
- [x] Haversine clustering
- [x] Photo validation
- [x] Department assignment
- [x] Error handling
- [x] Input validation
- [x] Auto-escalation logic
- [x] Ward statistics
- [x] Environment variable support
- [x] Type safety
- [x] Documentation

**Status: ✅ COMPLETE & READY TO USE**

---

**No frontend has been built yet** (as per requirements). 

Next step: Frontend development with React/Next.js to consume these endpoints and display the map/dashboard.
