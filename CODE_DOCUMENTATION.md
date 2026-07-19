# RoadPulse Backend - Code Documentation

## Overview

This document provides a detailed walkthrough of the RoadPulse backend implementation, explaining the design decisions, key algorithms, and code organization.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Express API Layer                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Routes (reports, clusters, escalation, wards)      │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                  Business Logic Layer                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services (reportService, clustering, AI logic)     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                 Utility & Config Layer                       │
│  ┌──────────────────┐    ┌──────────────────────────────┐   │
│  │  Geolocation     │    │  External APIs (OpenAI)      │   │
│  │  (Haversine)     │    │  Image Validation            │   │
│  └──────────────────┘    └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                               │
│  ┌──────────────┐   ┌─────────────┐   ┌─────────────────┐  │
│  │  PostgreSQL  │   │  OpenAI API │   │  Image Storage  │  │
│  │  (reports,   │   │  (vision &  │   │  (URLs/base64)  │  │
│  │   clusters)  │   │   text)     │   │                 │  │
│  └──────────────┘   └─────────────┘   └─────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Configuration Layer

### `src/config/database.ts`

**Purpose:** Manages PostgreSQL connection pool

```typescript
// Key features:
- Reuses connections (connection pooling)
- Error handling for idle clients
- Exports query() helper for executing SQL
- Exports getClient() for transactions
```

**Usage Pattern:**
```typescript
// Simple query
const result = await query('SELECT * FROM reports WHERE id = $1', [reportId]);

// With transaction
const client = await getClient();
try {
  await client.query('BEGIN');
  // Multiple queries...
  await client.query('COMMIT');
} catch (err) {
  await client.query('ROLLBACK');
}
```

### `src/config/openai.ts`

**Purpose:** Initializes OpenAI client with API key

```typescript
// Uses environment variable OPENAI_API_KEY
// Client ready for chat completions and vision API
// Centralized configuration for consistent API access
```

---

## Utility Layer

### `src/utils/haversine.ts`

**Purpose:** Calculates geographic distance between two coordinates

**Algorithm:**
```
Haversine Formula computes great-circle distance:
- Accounts for Earth's curvature
- Accurate for distances up to 150m (our clustering threshold)
- Returns distance in meters

Formula:
a = sin²(Δφ/2) + cos φ1 ⋅ cos φ2 ⋅ sin²(Δλ/2)
c = 2 ⋅ atan2(√a, √(1−a))
d = R ⋅ c (where R is Earth's radius in meters = 6,371,000m)
```

**Use Cases:**
- Finding nearby clusters within 150m radius
- Sorting reports by distance
- Geospatial analysis

**Example:**
```typescript
const distance = haversineDistance(28.6139, 77.2090, 28.6141, 77.2092);
// Returns ~200 meters (approximately)
```

### `src/utils/image.ts`

**Purpose:** Validates and processes image data

**Validation Checks:**
1. **Format Detection**
   - Identifies data URI vs raw base64
   - Extracts MIME type (image/jpeg, image/png, etc.)

2. **MIME Type Validation**
   - Allowed: jpeg, png, gif, webp
   - Rejects: other image formats or non-images

3. **Base64 Validation**
   - Attempts Buffer conversion
   - Ensures valid base64 encoding
   - Catches malformed data

**Return Structure:**
```typescript
interface ImageValidationResult {
  isValid: boolean;
  error?: string;      // Error message if !isValid
  base64?: string;     // Cleaned base64 data
  mimeType?: string;   // MIME type detected
}
```

---

## Business Logic Layer

### `src/services/reportService.ts`

This is the core of the application. It orchestrates:
1. AI vision validation
2. Geographic clustering
3. Department assignment
4. Report creation and enrichment

#### Key Functions

##### 1. `validatePhotoCategory(photoUrl, base64Image, category)`

**Purpose:** Use GPT-4o-mini vision to validate photo matches category

**Implementation:**
```
- Accepts photo as URL or base64
- Sends to OpenAI with detailed category definitions
- Parses JSON response with confidence (0-100)
- Returns confidence and reasoning
```

**Flow:**
```
User submits photo + claims category
        ↓
GPT-4o-mini vision analyzes image
        ↓
Returns confidence score (0-100)
        ↓
If confidence < 50%, mark needs_review=true
```

**Example Response:**
```json
{
  "confidence": 85,
  "reasoning": "Image clearly shows a pothole in road surface"
}
```

##### 2. `findNearbyCluster(latitude, longitude, category)`

**Purpose:** Locate existing clusters within 150m radius

**Algorithm:**
```
1. Query all clusters with same category (not resolved)
2. For each cluster:
   a. Calculate Haversine distance
   b. If distance ≤ 150m, return this cluster
3. Return null if no nearby cluster found
```

**Optimization:**
- Filters by category first (narrower result set)
- Filters by status (ignores resolved clusters)
- Limits results to 20 (reasonable for geographic area)

**Example:**
```
New report at (28.6139, 77.2090) - pothole
Query finds clusters within 150m radius
Found existing cluster at (28.6138, 77.2091)
Report attached, cluster.report_count++
```

##### 3. `getDepartmentAssignment(category, description)`

**Purpose:** Use GPT-4o-mini to assign department with reasoning

**Implementation:**
```
GPT-4o-mini decides based on:
- Category (pothole, waterlogging, etc.)
- Description (free-form user text)
- Department responsibilities

Outputs:
- Department ID (traffic_police, municipal_road, drainage)
- Reasoning (used in cluster.ai_reasoning)
```

**Decision Logic:**
```
- POTHOLE → Municipal Road Department
- WATERLOGGING → Drainage Department
- ACCIDENT → Traffic Police
- SIGNAL_FAILURE → Traffic Police
- BLOCKED_ROAD → Municipal Road Department
```

##### 4. `createReport(input)`

**Purpose:** Complete workflow for creating a report

**Step-by-step:**
```
1. Validate category enum
2. Ensure photo_url OR base64_image provided
3. Validate photo matches category (GPT-4o-mini)
4. Find nearby cluster or create new one
5. Get department assignment (GPT-4o-mini)
6. Insert into database
7. Enrich with cluster + department details
8. Return complete report
```

**Database Transactions:**
```
- Insert report record
- Update cluster report_count (if attaching to existing)
- Create cluster (if new)
```

**Error Handling:**
```
- Invalid category → 400 Bad Request
- Missing photo → 400 Bad Request
- OpenAI failure → logged, 500 error
- DB failure → logged, 500 error
```

##### 5. `enrichReportWithDetails(report)`

**Purpose:** Add cluster and department info to report

**Joins:**
```
reports.cluster_id → clusters
reports.department_assigned → departments

Returns nested structure:
{
  id, category, latitude, longitude, ...,
  cluster: { id, ward, report_count, ai_reasoning, ... },
  department: { id, name, category }
}
```

##### 6. `getReports(filters)`

**Purpose:** Fetch reports with optional filtering

**Supported Filters:**
```
- category: Filter by pothole, waterlogging, etc.
- status: Filter by open, in_progress, resolved, escalated
- ward: Filter by ward name (via clusters)
```

**SQL Pattern:**
```sql
SELECT r.*, c.* FROM reports r
LEFT JOIN clusters c ON r.cluster_id = c.id
WHERE (category = $1 OR $1 IS NULL)
  AND (status = $2 OR $2 IS NULL)
  AND (ward = $3 OR $3 IS NULL)
ORDER BY r.created_at DESC
```

##### 7. `updateReportStatus(reportId, newStatus)`

**Purpose:** Update report status with special handling for 'resolved'

**Special Logic:**
```
If newStatus == 'resolved':
  - Set resolved_at = NOW()
  
Otherwise:
  - Just update status
```

**Valid Statuses:**
- `open` - Initial state
- `in_progress` - Department assigned and working
- `resolved` - Issue fixed (triggers timestamp)
- `escalated` - Stale or high-priority

##### 8. `escalateOldReports(daysOld)`

**Purpose:** Find and mark old open reports as escalated

**Logic:**
```
1. Calculate cutoff date (now - daysOld)
2. Find all reports: status='open' AND created_at < cutoff
3. Update to status='escalated'
4. Also update parent clusters to 'escalated'
5. Return count of escalated reports
```

**Typical Usage:**
```
POST /api/escalate-check with days_old=60
Escalates any report open for 60+ days
```

---

## Route Layer

### `src/routes/reports.ts`

**POST /api/reports**
```
Request → Validate input
        → Call createReport() service
        → Return 201 with full report + cluster + department
```

**GET /api/reports**
```
Query params: category, status, ward
        → Call getReports(filters)
        → Return 200 with array
```

**PATCH /api/reports/:id/status**
```
Body: { status: string }
        → Call updateReportStatus()
        → Return 200 with updated report
```

**Error Handling:**
```
400 - Missing required fields, invalid values
404 - Report not found
500 - Server/OpenAI failures
```

### `src/routes/clusters.ts`

**GET /api/clusters**
```
No filters
        → Join clusters with departments
        → Return array with department names
```

### `src/routes/escalation.ts`

**POST /api/escalate-check**
```
Body (optional): { days_old: number }
        → Default days_old = 60
        → Call escalateOldReports()
        → Return count and message
```

### `src/routes/wards.ts`

**GET /api/wards/stats**
```
No parameters
        → Query ward_stats VIEW directly
        → Return statistics for all wards
```

---

## Application Setup

### `src/app.ts`

**Express Configuration:**
```typescript
- Middleware: express.json() with 50MB limit
- Health check: GET /health
- Routes: /api/* prefix
- 404 handler: Returns JSON error
- Error handler: Catches and logs uncaught errors
```

### `src/index.ts`

**Server Startup:**
```typescript
- Load .env via 'dotenv/config'
- Create Express app
- Listen on PORT (default 3000)
- Log startup message
```

---

## Data Flow Examples

### Example 1: Creating a Report

```
POST /api/reports
{
  "category": "pothole",
  "photo_url": "https://example.com/pothole.jpg",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "description": "Large hole near market"
}

↓ [reportService.createReport]

1. Validate category ✓
2. Call OpenAI vision API with photo
   → Returns {"confidence": 92, "reasoning": "Clear pothole visible"}
3. Set needs_review = false (92 ≥ 50)
4. Query nearby clusters (pothole, within 150m)
   → Found cluster at (28.6138, 77.2089)
5. Attach to cluster, increment report_count
6. Get department assignment
   → Returns {"department": "municipal_road", "reasoning": "..."}
7. Insert into reports table
8. Enrich with cluster and department details

RESPONSE 201:
{
  "id": "uuid",
  "category": "pothole",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "status": "open",
  "needs_review": false,
  "cluster": {
    "id": "cluster-uuid",
    "report_count": 3,
    "ai_reasoning": "Multiple potholes in commercial area"
  },
  "department": {
    "name": "Municipal Road Department"
  }
}
```

### Example 2: Filtering Reports

```
GET /api/reports?category=pothole&status=open

↓ [reportService.getReports]

SQL Query:
SELECT r.*, c.* FROM reports r
LEFT JOIN clusters c ON r.cluster_id = c.id
WHERE r.category = 'pothole' AND r.status = 'open'
ORDER BY r.created_at DESC

RESPONSE 200:
[
  { report1 with cluster },
  { report2 with cluster },
  ...
]
```

### Example 3: Escalating Old Reports

```
POST /api/escalate-check
{ "days_old": 60 }

↓ [reportService.escalateOldReports]

cutoffDate = now - 60 days

SQL: UPDATE reports 
     SET status = 'escalated' 
     WHERE status = 'open' AND created_at < cutoffDate

Result: 5 reports escalated

RESPONSE 200:
{
  "message": "Escalated 5 reports older than 60 days",
  "escalated_count": 5
}
```

---

## Constants & Configuration

### Global Constants
```typescript
const CATEGORY_ENUM = [
  'pothole',
  'waterlogging',
  'accident',
  'signal_failure',
  'blocked_road'
];

const CLUSTER_RADIUS_M = 150;        // Clustering distance
const CONFIDENCE_THRESHOLD = 50;     // AI confidence threshold
```

### Valid Statuses
```typescript
const VALID_STATUSES = [
  'open',          // Initial state
  'in_progress',   // Being worked on
  'resolved',      // Issue fixed
  'escalated'      // Requires escalation
];
```

### Department Mapping
```typescript
traffic_police   → Accidents, signal failures
municipal_road   → Potholes, blocked roads
drainage         → Waterlogging, flooding
```

---

## Error Scenarios & Handling

### Scenario 1: Invalid Photo
```
User submits photo that doesn't match category

1. OpenAI vision confidence = 15
2. needs_review = true
3. Report created but flagged
4. Admin review required before processing
```

### Scenario 2: OpenAI API Failure
```
OpenAI timeout or invalid key

1. Error logged to console
2. Service throws error
3. Express catch block
4. Return 500 with generic message
5. User retries or admin investigates
```

### Scenario 3: No Nearby Cluster
```
First pothole report in area

1. findNearbyCluster returns null
2. Create new cluster at report location
3. Get department assignment for new cluster
4. Store ai_reasoning in cluster
5. Report attached to new cluster
```

### Scenario 4: Database Connection Failure
```
PostgreSQL offline

1. query() throws error
2. Service throws error
3. Route catch block
4. Return 500 error
5. Client retries or admin checks DB
```

---

## Performance Considerations

### Database Queries
- **Indexed columns**: category, status, created_at
- **Join optimization**: Uses cluster_id foreign key
- **Pagination**: Can add LIMIT/OFFSET for large datasets

### OpenAI Calls
- **Cost**: 2 calls per report (vision + department)
- **Latency**: ~1-2 seconds per report
- **Error handling**: Graceful degradation

### Image Handling
- **Size limit**: 50MB via middleware
- **Formats**: JPEG, PNG, GIF, WebP
- **Storage**: URLs or base64 in database

---

## Security Considerations

### Environment Variables
- Never commit `.env` file
- Use `.env.example` as template
- Rotate OPENAI_API_KEY regularly

### Input Validation
- Validate latitude/longitude ranges
- Validate category against enum
- Validate MIME types for images
- Sanitize descriptions

### Database
- Use parameterized queries (prevents SQL injection)
- Connection pooling (prevents exhaustion)
- Error messages don't leak sensitive info

### API Security (Not Yet Implemented)
- Add authentication (JWT, OAuth)
- Add rate limiting
- Add CORS configuration
- Add request size limits (done)

---

## Testing Strategy

### Unit Tests (Recommended)
```typescript
// Test haversine function
test('haversineDistance calculates correctly', () => {
  const dist = haversineDistance(0, 0, 0, 1);
  expect(dist).toBeCloseTo(111320, -2); // ~111km per degree
});

// Test image validation
test('validateBase64Image rejects invalid data', () => {
  const result = validateBase64Image('invalid!!!');
  expect(result.isValid).toBe(false);
});
```

### Integration Tests (Recommended)
```typescript
// Test full report creation
test('POST /api/reports creates report with cluster', async () => {
  const response = await request(app)
    .post('/api/reports')
    .send({
      category: 'pothole',
      photo_url: 'https://example.com/pothole.jpg',
      latitude: 28.6139,
      longitude: 77.2090
    });
  
  expect(response.status).toBe(201);
  expect(response.body.cluster).toBeDefined();
});
```

### Manual Testing (Done During Development)
- Test each endpoint with curl/Postman
- Test error scenarios (invalid input, missing fields)
- Test OpenAI failures (disconnect or timeout)
- Test database failures (stop PostgreSQL)

---

## Future Enhancements

### Immediate
- [ ] Add TypeScript strict mode for all files
- [ ] Add input validation middleware
- [ ] Add request logging middleware

### Short-term
- [ ] Add JWT authentication
- [ ] Add rate limiting (express-rate-limit)
- [ ] Add request/response logging
- [ ] Add unit tests
- [ ] Add integration tests

### Medium-term
- [ ] Add Redis caching for GPT responses
- [ ] Add image optimization (sharp)
- [ ] Add S3 integration for image storage
- [ ] Add email notifications
- [ ] Add WebSocket for real-time updates

### Long-term
- [ ] GraphQL API layer
- [ ] Machine learning for pattern detection
- [ ] Mobile app backend integration
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

---

## Debugging Tips

### Enable Detailed Logging
```typescript
// In reportService.ts, add:
console.log('Creating report:', input);
console.log('Photo validation result:', photoValidation);
console.log('Nearby cluster:', nearbyCluster);
```

### Test Database Connection
```bash
psql -d roadpulse -c "SELECT COUNT(*) FROM reports;"
```

### Monitor OpenAI Usage
```bash
# Check API usage at https://platform.openai.com/account/usage/overview
```

### Check Process Memory
```bash
node --expose-gc src/index.ts
# Monitor with: npm install -g clinic
# clinic doctor -- npm run dev
```

---

## References

- **PostgreSQL Documentation**: https://www.postgresql.org/docs/
- **Express.js Guide**: https://expressjs.com/en/guide/routing.html
- **OpenAI API**: https://platform.openai.com/docs/api-reference
- **Haversine Formula**: https://en.wikipedia.org/wiki/Haversine_formula
- **Node.js Best Practices**: https://github.com/goldbergyoni/nodebestpractices

