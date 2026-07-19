# RoadPulse Backend - Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         HTTP Client / Frontend                      │
└──────────────────────────────────┬──────────────────────────────────┘
                                   │
                                   │ REST API
                                   ↓
┌──────────────────────────────────────────────────────────────────────┐
│                       Express.js Server (Port 3000)                  │
├──────────────────────────────────────────────────────────────────────┤
│ Middleware                                                           │
│ ├─ JSON body parser (50MB limit)                                   │
│ ├─ Error handler                                                   │
│ └─ 404 fallback                                                    │
└──────────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ↓              ↓              ↓
    ┌────────────────────┐  ┌─────────────┐  ┌────────────┐
    │   Reports Router   │  │ Clusters    │  │ Escalation │
    │   (POST, GET,      │  │ Router      │  │ & Wards    │
    │   PATCH /reports)  │  │ (GET)       │  │ Routers    │
    └────────────────────┘  └─────────────┘  └────────────┘
           │
           ↓
    ┌──────────────────────────────┐
    │   reportService.ts           │
    │   (Business Logic)           │
    ├──────────────────────────────┤
    │ • validatePhotoCategory()    │──→ OpenAI GPT-4o-mini Vision
    │ • findNearbyCluster()        │──→ Haversine Algorithm
    │ • getDepartmentAssignment()  │──→ OpenAI GPT-4o-mini Text
    │ • createReport()             │
    │ • getReports()               │
    │ • updateReportStatus()       │
    │ • escalateOldReports()       │
    └──────────────────────────────┘
           │
           ↓
    ┌──────────────────────────────┐
    │   PostgreSQL Database        │
    ├──────────────────────────────┤
    │ • departments               │
    │ • clusters                  │
    │ • reports                   │
    │ • ward_stats (view)         │
    └──────────────────────────────┘
           ↑
           │
    ┌──────────────────────────────┐
    │   Database Connection Pool   │
    │   (PG Client)               │
    └──────────────────────────────┘
```

---

## Request Processing Flow

### POST /api/reports - Create Report

```
HTTP Request
    ↓
[Input Validation]
├─ Required fields check
├─ Lat/long range validation
├─ Base64 image format check
└─ Category enum validation
    ↓
[validatePhotoCategory()]
├─ Send image + category to OpenAI GPT-4o-mini Vision
├─ Receive confidence (0-100) + reasoning
└─ Set needs_review = true if confidence < 50
    ↓
[findNearbyCluster()]
├─ Query clusters of same category
├─ Calculate Haversine distance for each
├─ If distance ≤ 150m → return cluster
└─ If no match → return null
    ↓
[Create/Attach Cluster]
├─ If cluster found → increment report_count
└─ If no cluster → CREATE new cluster at report location
    ↓
[getDepartmentAssignment()]
├─ Query all departments + category_mappings
├─ Send to OpenAI GPT-4o-mini Text
├─ Receive department_id + reasoning
└─ Store ai_reasoning on cluster
    ↓
[Database Transaction]
├─ INSERT report row
├─ UPDATE cluster row
└─ COMMIT
    ↓
[Enrich Response]
├─ JOIN report + cluster + department data
└─ Return full context
    ↓
HTTP 201 Response
```

---

## Data Model Relationships

```
departments (1)
    ↑
    │ foreign key
    │
clusters (N)  ←→  reports (N)
    │              │
    │              │
    └──────────────┘
  (One cluster
   has many reports)
```

---

## File Dependency Graph

```
src/index.ts
    ↓
src/app.ts
    ├─ src/routes/reports.ts
    │   └─ src/services/reportService.ts
    │       ├─ src/config/database.ts
    │       ├─ src/config/openai.ts
    │       ├─ src/utils/haversine.ts
    │       └─ src/utils/image.ts
    │
    ├─ src/routes/clusters.ts
    │   └─ src/services/reportService.ts
    │       └─ [dependencies above]
    │
    ├─ src/routes/escalation.ts
    │   └─ src/config/database.ts
    │
    └─ src/routes/wards.ts
        └─ src/config/database.ts
```

---

## Database Schema Relationships

```
┌─────────────────────┐
│   departments       │
├─────────────────────┤
│ id (UUID, PK)       │
│ name (VARCHAR)      │ ← Unique: "Traffic Police", etc.
│ category_mapping[]  │ ← Handles: ['accident', 'signal_failure', ...]
│ created_at          │
│ updated_at          │
└─────────────────────┘
        ↑
        │ Foreign Key
        │
┌─────────────────────────────────┐
│   clusters                      │
├─────────────────────────────────┤
│ id (UUID, PK)                   │
│ category (ENUM)                 │
│ center_latitude (DECIMAL)       │
│ center_longitude (DECIMAL)      │
│ report_count (INTEGER)          │ ← Incremented per report
│ status (ENUM)                   │ ← open, in_progress, resolved, escalated
│ department_assigned (UUID, FK)  │ ← Link to departments
│ ward (VARCHAR)                  │ ← For aggregation
│ ai_reasoning (TEXT)             │ ← AI-generated routing explanation
│ created_at                      │
│ updated_at                      │
└─────────────────────────────────┘
        ↑
        │ Foreign Key
        │
┌──────────────────────────────────────────┐
│   reports                                │
├──────────────────────────────────────────┤
│ id (UUID, PK)                            │
│ category (ENUM)                          │
│ photo_url (TEXT)                         │
│ latitude (DECIMAL)                       │
│ longitude (DECIMAL)                      │
│ description (TEXT)                       │
│ status (ENUM)                            │
│ needs_review (BOOLEAN)                   │ ← true if photo confidence < 50%
│ department_assigned (UUID, FK)           │
│ cluster_id (UUID, FK)                    │ ← Assigned by clustering algorithm
│ reporter_id (TEXT, nullable)             │ ← Anonymous reporting support
│ created_at (TIMESTAMP)                   │
│ updated_at (TIMESTAMP)                   │
│ resolved_at (TIMESTAMP, nullable)        │ ← Set when status='resolved'
└──────────────────────────────────────────┘
```

---

## AI Processing Pipeline

### Photo Validation (GPT-4o-mini Vision)

```
Input Image
    ↓
[OpenAI API Call]
├─ Model: gpt-4o-mini
├─ Image URL: data:image/jpeg;base64,... or https://...
├─ Task: "Validate if image shows claimed category"
└─ Max tokens: 200
    ↓
[GPT-4o-mini Analysis]
├─ Examines image content
├─ Compares against category definitions
├─ Assigns confidence score (0-100%)
└─ Provides brief reasoning
    ↓
Output JSON
{
  "confidence": 87,
  "reasoning": "Image shows pavement damage consistent with pothole"
}
```

### Department Assignment (GPT-4o-mini Text)

```
Input Context
├─ Category: "pothole"
├─ Departments:
│  ├─ Traffic Police: ['accident', 'signal_failure', 'blocked_road']
│  ├─ Municipal Road Dept: ['pothole', 'blocked_road']
│  └─ Drainage Dept: ['waterlogging']
└─ Cluster location: (lat, long)
    ↓
[OpenAI API Call]
├─ Model: gpt-4o-mini
├─ Task: "Route this report to appropriate department"
└─ Max tokens: 150
    ↓
[GPT-4o-mini Routing Logic]
├─ Matches category to departments
├─ Considers department expertise
└─ Generates routing explanation
    ↓
Output JSON
{
  "department_id": "550e8400-e29b-41d4-a716-446655440002",
  "reasoning": "Routed to Municipal Road Department due to pothole category"
}
```

---

## Geospatial Clustering Algorithm

### Haversine Distance Calculation

```
Given: Two points (lat1, lon1) and (lat2, lon2)

Formula:
    Δσ = arccos(sin(lat1) * sin(lat2) + cos(lat1) * cos(lat2) * cos(Δλ))
    d = R * Δσ

Where:
    R = Earth's radius (6,371 km)
    Δλ = difference in longitude
    Δσ = angular distance in radians

Implementation:
    a = sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlon/2)
    c = 2 * asin(√a)
    d = R * c

Result: Distance in meters
```

### Clustering Logic

```
New Report at (lat_new, lon_new)
    ↓
[Query Candidates]
├─ Find all clusters with category = report.category
└─ Find clusters with status != 'resolved'
    ↓
[Calculate Distances]
├─ For each cluster: distance = haversine(report_location, cluster_center)
└─ Filter to distance ≤ 150m
    ↓
[Determine Action]
├─ If no clusters found → CREATE new cluster
│  └─ center_latitude = lat_new
│  └─ center_longitude = lon_new
│  └─ report_count = 1
│
├─ If one cluster found → ATTACH to cluster
│  └─ cluster.report_count += 1
│  └─ report.cluster_id = cluster.id
│
└─ If multiple clusters found → ATTACH to nearest
   └─ cluster.report_count += 1
   └─ report.cluster_id = closest_cluster.id
```

---

## API Endpoint Call Flow

### 1. POST /api/reports

```
Client Request
    ↓
Route Handler: reportService.createReport()
    ├─ Step 1: validatePhotoCategory()
    │   └─ Calls OpenAI vision API
    │   └─ Returns confidence + reasoning
    │   └─ Sets needs_review flag
    │
    ├─ Step 2: findNearbyCluster()
    │   └─ Queries database
    │   └─ Calculates Haversine distances
    │   └─ Returns existing or null
    │
    ├─ Step 3: getDepartmentAssignment()
    │   └─ Queries departments
    │   └─ Calls OpenAI text API
    │   └─ Stores ai_reasoning
    │
    └─ Step 4: enrichReportWithDetails()
        └─ Joins all related data
        └─ Returns full context
    ↓
HTTP 201 Response
```

### 2. GET /api/reports

```
Query: ?category=pothole&status=open&ward=North%20Delhi
    ↓
Route Handler: reportService.getReports(filters)
    ├─ Apply category filter (if provided)
    ├─ Apply status filter (if provided)
    ├─ Apply ward filter (if provided)
    └─ Build dynamic SQL query
    ↓
Database Query
    └─ SELECT from reports
       JOIN clusters ON reports.cluster_id = clusters.id
       JOIN departments ON reports.department_assigned = departments.id
       WHERE ... (filters applied)
    ↓
HTTP 200 Response
```

### 3. GET /api/clusters

```
Route Handler
    ├─ Query all clusters
    ├─ JOIN with departments
    └─ Include ai_reasoning
    ↓
Database Query
    └─ SELECT clusters with count of reports
       GROUP BY cluster_id
    ↓
HTTP 200 Response
(Used for map visualization)
```

### 4. PATCH /api/reports/:id/status

```
Body: {"status": "resolved"}
    ↓
Validation
    ├─ Check status is valid enum value
    └─ Check report exists
    ↓
Database Update
    ├─ UPDATE reports SET status = $1
    ├─ If status = 'resolved':
    │   └─ SET resolved_at = NOW()
    └─ COMMIT
    ↓
HTTP 200 Response
```

### 5. POST /api/escalate-check

```
Route Handler: escalateOldReports()
    ├─ Find all reports WHERE:
    │   ├─ status IN ('open', 'in_progress')
    │   └─ (NOW() - created_at) > 60 days
    │
    ├─ Update their status to 'escalated'
    │
    ├─ Find all clusters WHERE:
    │   ├─ status IN ('open', 'in_progress')
    │   └─ (NOW() - created_at) > 60 days
    │
    └─ Update their status to 'escalated'
    ↓
HTTP 200 Response
(Returns count of escalated items)
```

### 6. GET /api/wards/stats

```
Route Handler
    ├─ Query ward_stats view
    └─ No filters needed
    ↓
Database Query
    └─ SELECT * FROM ward_stats
    ↓
Results Include
    ├─ ward (GROUP KEY)
    ├─ total_complaints (COUNT)
    ├─ resolved_complaints (COUNT WHERE status='resolved')
    ├─ avg_resolution_days (AVG of resolved_at - created_at)
    └─ pending_over_60_days (COUNT of unresolved >60 days)
    ↓
HTTP 200 Response
```

---

## Error Handling Flow

```
Endpoint Call
    ↓
[Input Validation]
├─ Missing required fields? → 400
├─ Invalid data types? → 400
├─ Invalid enum values? → 400
└─ Pass validation
    ↓
[Database Operation]
├─ Connection failure? → 500
├─ Query error? → 500
├─ Constraint violation? → 400 or 500
└─ Success
    ↓
[External API Call] (OpenAI)
├─ API key invalid? → 500
├─ API rate limited? → 500
├─ API timeout? → 500
├─ Invalid response format? → 500
└─ Success
    ↓
[Response Generation]
├─ Serialization error? → 500
└─ Success → 200/201/204
    ↓
Client Response
```

---

## Type Safety (TypeScript)

```
Interface Definitions
├─ ReportInput
├─ ReportWithClusterAndDept
├─ ClusterData
├─ DepartmentData
└─ QueryFilters

Enum Validation
├─ Categories: pothole, waterlogging, accident, signal_failure, blocked_road
├─ Statuses: open, in_progress, resolved, escalated
└─ Checked on input and database

Generic Database Queries
├─ Query<T> for type-safe responses
└─ Compile-time type checking
```

---

## Performance Characteristics

### Query Performance

| Operation | Complexity | Optimization |
|-----------|-----------|--------------|
| Find nearby clusters | O(n) | Limited to category first |
| Haversine calculation | O(1) | Simple math operation |
| Report creation | O(log n) | Uses indexes |
| List reports | O(m log m) | Index on category + status |
| Ward aggregation | O(n) | Pre-computed view |
| Escalation check | O(n) | Full table scan (rare) |

### Connection Pooling

```
Request 1 ─┐
Request 2 ─┼─→ [Connection Pool] → PostgreSQL
Request 3 ─┤   (default 10 connections)
Request 4 ─┘
```

Connection reuse reduces overhead significantly.

---

## Deployment Architecture

```
Production Server
├─ Node.js Runtime
├─ Express.js Application
├─ PostgreSQL Client (Pool)
├─ OpenAI API Client
└─ 50MB JSON/File Upload Support

Environment
├─ DATABASE_URL → PostgreSQL 14+
├─ OPENAI_API_KEY → OpenAI GPT-4o-mini
├─ NODE_ENV → production
└─ PORT → 3000 (default)
```

---

## Security Considerations

```
Input Validation
├─ Type checking (TypeScript)
├─ Range validation (lat/long)
├─ Enum validation (category, status)
├─ Base64 MIME type check
└─ SQL injection prevention (parameterized queries)

API Security
├─ No sensitive data in error messages
├─ API keys in environment variables
├─ 50MB payload limit
└─ CORS ready (can be added)

Database Security
├─ Connection pooling
├─ Foreign key constraints
├─ NO SQL injection via pg client
└─ Timestamps for audit trail
```

---

**Architecture: Production-ready, scalable, maintainable**
