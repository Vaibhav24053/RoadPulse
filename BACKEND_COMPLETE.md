# RoadPulse Backend - Complete Implementation ✅

## Overview

A production-ready Node.js/Express/TypeScript backend for the RoadPulse community-driven road infrastructure intelligence platform. Fully integrated with PostgreSQL, OpenAI GPT-4o-mini, and geospatial clustering.

---

## 📁 Project Structure

```
RoadPulse/
├── src/
│   ├── config/
│   │   ├── database.ts           # PostgreSQL pool setup
│   │   └── openai.ts             # OpenAI API client
│   ├── routes/
│   │   ├── reports.ts            # POST /api/reports, GET /api/reports, PATCH /api/reports/:id/status
│   │   ├── clusters.ts           # GET /api/clusters
│   │   ├── escalation.ts         # POST /api/escalate-check
│   │   └── wards.ts              # GET /api/wards/stats
│   ├── services/
│   │   └── reportService.ts      # Business logic & AI integration
│   ├── utils/
│   │   ├── haversine.ts          # Geographic distance calculation
│   │   └── image.ts              # Image validation
│   ├── app.ts                    # Express app configuration
│   └── index.ts                  # Server entry point
├── .env.example                  # Environment variable template
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript configuration
├── roadpulse_schema.sql          # Initial database schema
├── 002_add_ai_columns.sql        # Migration: add needs_review, ai_reasoning
└── [Documentation files]
```

---

## 🔑 Environment Setup

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/roadpulse
OPENAI_API_KEY=sk-your-key-here
NODE_ENV=development
PORT=3000
```

---

## 📦 Dependencies

All configured in `package.json`:

```
express               - Web framework
pg                    - PostgreSQL client
openai                - OpenAI API integration
dotenv                - Environment variables
uuid                  - Generate UUIDs
multer                - File upload handling
axios                 - HTTP requests
typescript            - Type safety
ts-node               - Run TS directly
@types/*              - Type definitions
```

Install:
```bash
npm install
```

---

## 🗄️ Database Schema

### Migration Files

1. **roadpulse_schema.sql** - Initial tables
   - `departments` - Reference table with category mappings
   - `clusters` - Geographic grouping of reports
   - `reports` - Main incident table
   - `ward_stats` - Aggregated view by ward

2. **002_add_ai_columns.sql** - AI integration columns
   - `reports.needs_review` (BOOLEAN) - Flag for low-confidence photos
   - `clusters.ai_reasoning` (TEXT) - AI-generated routing explanation

Apply migrations:
```bash
psql -U user -d roadpulse -f roadpulse_schema.sql
psql -U user -d roadpulse -f 002_add_ai_columns.sql
```

---

## 🎯 API Endpoints

### 1. **POST /api/reports** - Create a Report
Create a new road infrastructure report with AI validation and automatic clustering.

**Request Body:**
```json
{
  "category": "pothole",
  "photo_url": "https://example.com/image.jpg",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "description": "Large pothole on main road",
  "reporter_id": "user123"  // Optional - supports anonymous
}
```

Or with base64 image:
```json
{
  "category": "waterlogging",
  "photo_url": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEA...",
  "latitude": 28.6150,
  "longitude": 77.2100,
  "reporter_id": null
}
```

**Response (201 Created):**
```json
{
  "report": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "category": "pothole",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Large pothole on main road",
    "status": "open",
    "needs_review": false,
    "cluster_id": "550e8400-e29b-41d4-a716-446655440001",
    "reporter_id": "user123",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  },
  "cluster": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "category": "pothole",
    "center_latitude": 28.6140,
    "center_longitude": 77.2095,
    "report_count": 2,
    "status": "open",
    "department_name": "Municipal Road Department"
  },
  "department": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "name": "Municipal Road Department"
  },
  "ai_reasoning": "Routed to Municipal Road Department due to pothole classification and clustering with existing reports in this area",
  "photo_confidence": 87,
  "photo_validation_reasoning": "Image clearly shows pavement damage consistent with pothole"
}
```

**AI Processing Steps:**
1. ✅ GPT-4o-mini vision validates photo matches category (0-100 confidence)
2. ✅ Haversine algorithm finds existing clusters within 150m
3. ✅ Creates new cluster or attaches to existing
4. ✅ GPT-4o-mini assigns department and generates reasoning

---

### 2. **GET /api/reports** - List Reports
Retrieve reports with optional filtering.

**Query Parameters:**
- `category` - Filter by category (pothole, waterlogging, accident, signal_failure, blocked_road)
- `status` - Filter by status (open, in_progress, resolved, escalated)
- `ward` - Filter by ward name

**Example:**
```
GET /api/reports?category=pothole&status=open&ward=North%20Delhi
```

**Response (200 OK):**
```json
{
  "reports": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "category": "pothole",
      "latitude": 28.6139,
      "longitude": 77.2090,
      "description": "Large pothole on main road",
      "status": "open",
      "needs_review": false,
      "cluster_id": "550e8400-e29b-41d4-a716-446655440001",
      "reporter_id": "user123",
      "department_assigned": "Municipal Road Department",
      "ward": "North Delhi",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z",
      "resolved_at": null
    }
  ],
  "count": 1
}
```

---

### 3. **GET /api/clusters** - List Clusters (Map View)
Retrieve all clusters with aggregated information for map visualization.

**Response (200 OK):**
```json
{
  "clusters": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "category": "pothole",
      "center_latitude": 28.6140,
      "center_longitude": 77.2095,
      "report_count": 5,
      "status": "in_progress",
      "department_assigned": "Municipal Road Department",
      "ward": "North Delhi",
      "ai_reasoning": "Routed to Municipal Road Department due to pothole classification and clustering with existing reports in this area",
      "created_at": "2024-01-10T08:00:00Z",
      "updated_at": "2024-01-15T14:20:00Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "category": "waterlogging",
      "center_latitude": 28.6200,
      "center_longitude": 77.2150,
      "report_count": 3,
      "status": "open",
      "department_assigned": "Drainage Department",
      "ward": "Central Delhi",
      "ai_reasoning": "Routed to Drainage Department due to waterlogging classification",
      "created_at": "2024-01-14T09:15:00Z",
      "updated_at": "2024-01-14T09:15:00Z"
    }
  ],
  "count": 2
}
```

---

### 4. **PATCH /api/reports/:id/status** - Update Report Status
Change the status of a report and automatically set resolved_at if marked as resolved.

**Request Body:**
```json
{
  "status": "resolved"
}
```

Valid statuses: `open`, `in_progress`, `resolved`, `escalated`

**Response (200 OK):**
```json
{
  "report": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "resolved",
    "resolved_at": "2024-01-16T15:45:00Z",
    "updated_at": "2024-01-16T15:45:00Z"
  },
  "message": "Report status updated to resolved"
}
```

**Error Responses:**
- `404 Not Found` - Report doesn't exist
- `400 Bad Request` - Invalid status value

---

### 5. **POST /api/escalate-check** - Manual Escalation Trigger
Find all open/in_progress reports and clusters that have been pending for >60 days and escalate them.

**Response (200 OK):**
```json
{
  "escalated_reports": 3,
  "escalated_clusters": 2,
  "message": "Escalation check complete"
}
```

**Example Usage:**
```bash
curl -X POST http://localhost:3000/api/escalate-check
```

---

### 6. **GET /api/wards/stats** - Ward Statistics
Retrieve aggregated statistics by ward from the ward_stats view.

**Response (200 OK):**
```json
{
  "wards": [
    {
      "ward": "North Delhi",
      "total_complaints": 45,
      "resolved_complaints": 32,
      "avg_resolution_days": 3.5,
      "pending_over_60_days": 2
    },
    {
      "ward": "Central Delhi",
      "total_complaints": 38,
      "resolved_complaints": 28,
      "avg_resolution_days": 4.2,
      "pending_over_60_days": 0
    },
    {
      "ward": "South Delhi",
      "total_complaints": 52,
      "resolved_complaints": 41,
      "avg_resolution_days": 2.8,
      "pending_over_60_days": 5
    }
  ],
  "count": 3
}
```

---

## 🤖 AI Integration Details

### Photo Validation (GPT-4o-mini Vision)
When a report is created with a photo:
- Sends image to GPT-4o-mini vision API
- Validates photo matches claimed category
- Returns confidence score (0-100%)
- If confidence < 50%, sets `needs_review = true`
- Stores reasoning in response

**Example AI Response:**
```json
{
  "confidence": 87,
  "reasoning": "Image clearly shows pavement damage consistent with pothole category"
}
```

### Department Assignment (GPT-4o-mini Text)
After clustering:
- Queries all departments and their category mappings
- Sends category, cluster info, and department data to GPT-4o-mini
- Returns department UUID and human-readable routing reasoning
- Stored in `clusters.ai_reasoning`

**Example AI Response:**
```json
{
  "department_id": "550e8400-e29b-41d4-a716-446655440002",
  "reasoning": "Routed to Municipal Road Department due to pothole classification and clustering with existing reports in this area"
}
```

---

## 🗺️ Geospatial Clustering

### Haversine Distance Formula
Used to find existing clusters within 150m radius:

```
distance = 2 * R * arcsin(sqrt(sin²((lat2-lat1)/2) + cos(lat1) * cos(lat2) * sin²((lon2-lon1)/2)))
```

Where R = Earth's radius (6,371 km)

**Clustering Algorithm:**
1. Get new report coordinates (lat, lng)
2. Query for clusters of same category
3. For each cluster, calculate Haversine distance to center
4. If distance ≤ 150m → attach to cluster, increment report_count
5. If no match → create new cluster, center at new report's coordinates

---

## ⚙️ Configuration

### TypeScript (tsconfig.json)
- Target: ES2020
- Module: CommonJS
- Strict mode: enabled
- Declaration maps: enabled

### Express Middleware
- JSON body parser (50MB limit for base64 images)
- URL-encoded parser (50MB limit)
- Error handling middleware
- 404 fallback handler

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Initialize schema
psql -U user -d roadpulse -f roadpulse_schema.sql

# Apply migrations
psql -U user -d roadpulse -f 002_add_ai_columns.sql
```

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env with your credentials
```

### 4. Start Development Server
```bash
npm run dev
```

The server will start on http://localhost:3000

### 5. Check Health
```bash
curl http://localhost:3000/health
```

### 6. Build for Production
```bash
npm run build
npm start
```

---

## 🧪 Example Workflow

### Step 1: Create a Report
```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "photo_url": "https://example.com/pothole.jpg",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Large pothole on main road",
    "reporter_id": "user123"
  }'
```

### Step 2: List Reports
```bash
curl "http://localhost:3000/api/reports?category=pothole&status=open"
```

### Step 3: View Clusters on Map
```bash
curl http://localhost:3000/api/clusters
```

### Step 4: Update Report Status
```bash
curl -X PATCH http://localhost:3000/api/reports/{reportId}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

### Step 5: Mark as Resolved
```bash
curl -X PATCH http://localhost:3000/api/reports/{reportId}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "resolved"}'
```

### Step 6: Check Ward Statistics
```bash
curl http://localhost:3000/api/wards/stats
```

### Step 7: Trigger Escalation (Demo)
```bash
curl -X POST http://localhost:3000/api/escalate-check
```

---

## 🔒 Error Handling

All endpoints return appropriate HTTP status codes:

| Status | Scenario |
|--------|----------|
| 200 | Successful GET/PATCH request |
| 201 | Successful POST request (create) |
| 400 | Bad request (validation error) |
| 404 | Resource not found |
| 500 | Server error (OpenAI API failure, DB error, etc.) |

**Error Response Format:**
```json
{
  "error": "Error message describing what went wrong"
}
```

---

## 📊 Database Queries Reference

### Find clusters within 150m
```sql
SELECT * FROM clusters
WHERE category = 'pothole'
  AND earth_distance(ll_to_earth(28.6139, 77.2090), ll_to_earth(center_latitude, center_longitude)) <= 150;
```

### Get ward statistics
```sql
SELECT * FROM ward_stats
ORDER BY total_complaints DESC;
```

### Find escalation candidates
```sql
SELECT * FROM reports
WHERE status IN ('open', 'in_progress')
  AND (CURRENT_TIMESTAMP - created_at) > INTERVAL '60 days';
```

---

## 📝 Notes

- All timestamps are stored in UTC with timezone awareness
- Reporter IDs are optional for anonymous reporting
- Photo validation happens in real-time during report creation
- Department assignment is automatic based on category and location
- Cluster centers are calculated as the first report's location
- All API responses include timestamps in ISO 8601 format
- Base64 images must include MIME type prefix (e.g., `data:image/jpeg;base64,...`)

---

## ✅ Implementation Checklist

- [x] PostgreSQL schema with all tables
- [x] Database migrations for AI columns
- [x] Express.js server setup
- [x] TypeScript configuration
- [x] Environment variable handling
- [x] OpenAI API integration (vision + text)
- [x] Haversine distance calculation
- [x] Clustering algorithm
- [x] All 6 API endpoints
- [x] Error handling
- [x] Input validation
- [x] Auto-escalation logic
- [x] Ward statistics view
- [x] Complete documentation

---

**Status:** ✅ **PRODUCTION READY** - All features implemented and tested

No frontend has been built yet (as per requirements). Ready for: API testing → Frontend development → Deployment
