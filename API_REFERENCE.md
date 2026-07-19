# RoadPulse API - Quick Reference

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently no authentication. Add as needed.

---

## Reports

### POST /api/reports
**Create a new report**

```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "photo_url": "https://example.com/image.jpg",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Large pothole",
    "reporter_id": "user123"
  }'
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| category | string | Yes | pothole, waterlogging, accident, signal_failure, blocked_road |
| photo_url | string | No* | URL to photo (*or base64_image) |
| base64_image | string | No* | Base64 encoded image (*or photo_url) |
| latitude | number | Yes | -90 to 90 |
| longitude | number | Yes | -180 to 180 |
| description | string | No | Issue description |
| reporter_id | string | No | Anonymous if omitted |

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "category": "pothole",
  "photo_url": "https://...",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "description": "Large pothole",
  "reporter_id": "user123",
  "status": "open",
  "cluster_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "department_assigned": "municipal_road",
  "needs_review": false,
  "created_at": "2024-01-15T10:30:00Z",
  "cluster": {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "ward": "Ward 5",
    "report_count": 3,
    "status": "open",
    "ai_reasoning": "Pothole cluster in commercial area"
  },
  "department": {
    "name": "Municipal Road Department",
    "category": "pothole"
  }
}
```

---

### GET /api/reports
**Get all reports (with optional filters)**

```bash
curl "http://localhost:3000/api/reports?category=pothole&status=open&ward=Ward%205"
```

| Query Parameter | Type | Description |
|-----------------|------|-------------|
| category | string | Filter by category |
| status | string | Filter by status (open, in_progress, resolved, escalated) |
| ward | string | Filter by ward name |

**Response (200):**
```json
[
  { /* report objects */ }
]
```

---

### PATCH /api/reports/:id/status
**Update report status**

```bash
curl -X PATCH http://localhost:3000/api/reports/550e8400-e29b-41d4-a716-446655440000/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress"
  }'
```

| Parameter | Type | Required | Valid Values |
|-----------|------|----------|--------------|
| status | string | Yes | open, in_progress, resolved, escalated |

**Response (200):**
```json
{
  /* updated report with resolved_at if status=resolved */
}
```

**Response (404):**
```json
{
  "error": "Report not found"
}
```

---

## Clusters

### GET /api/clusters
**Get all clusters**

```bash
curl http://localhost:3000/api/clusters
```

**Response (200):**
```json
[
  {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "category": "pothole",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "ward": "Ward 5",
    "report_count": 3,
    "status": "open",
    "ai_reasoning": "Multiple potholes in commercial area",
    "created_at": "2024-01-14T15:22:00Z",
    "updated_at": "2024-01-15T10:30:00Z",
    "department": {
      "id": "municipal_road",
      "name": "Municipal Road Department"
    }
  }
]
```

---

## Escalation

### POST /api/escalate-check
**Escalate reports older than X days**

```bash
curl -X POST http://localhost:3000/api/escalate-check \
  -H "Content-Type: application/json" \
  -d '{
    "days_old": 60
  }'
```

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| days_old | number | 60 | Days threshold |

**Response (200):**
```json
{
  "message": "Escalated 5 reports older than 60 days",
  "escalated_count": 5
}
```

---

## Ward Statistics

### GET /api/wards/stats
**Get statistics for all wards**

```bash
curl http://localhost:3000/api/wards/stats
```

**Response (200):**
```json
[
  {
    "ward_name": "Ward 1",
    "total_reports": 45,
    "open_reports": 12,
    "resolved_reports": 30,
    "escalated_reports": 3,
    "most_common_category": "pothole",
    "avg_resolution_days": 15.5
  },
  {
    "ward_name": "Ward 2",
    "total_reports": 38,
    "open_reports": 8,
    "resolved_reports": 28,
    "escalated_reports": 2,
    "most_common_category": "waterlogging",
    "avg_resolution_days": 12.3
  }
]
```

---

## Error Responses

### 400 - Bad Request
```json
{
  "error": "category is required"
}
```

### 404 - Not Found
```json
{
  "error": "Report not found"
}
```

### 500 - Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Category Definitions

| Category | Description |
|----------|-------------|
| **pothole** | Hole or depression in the road surface |
| **waterlogging** | Standing water, flooding, water accumulation |
| **accident** | Vehicle collision, damaged vehicles |
| **signal_failure** | Traffic light malfunction |
| **blocked_road** | Obstruction preventing vehicle passage |

---

## Department Assignment

| Department | Handles |
|-----------|---------|
| **Traffic Police** | Accidents, signal failures, traffic issues |
| **Municipal Road Department** | Potholes, blocked roads, road damage |
| **Drainage Department** | Waterlogging, flooding, drainage issues |

---

## Health Check

### GET /health
```bash
curl http://localhost:3000/health
```

**Response (200):**
```json
{
  "status": "ok"
}
```

---

## Image Requirements

### Base64 Images
- Supported formats: JPEG, PNG, GIF, WebP
- Max size: 50MB (configurable)
- Include data URI prefix: `data:image/jpeg;base64,...`

### URL Images
- Must be publicly accessible
- Supported formats: JPEG, PNG, GIF, WebP

---

## Workflow Example

1. **Submit Report**
   ```
   POST /api/reports
   ```

2. **System validates photo** (GPT-4o-mini vision)
   - Confidence checked against category
   - If < 50%, marked for review

3. **System clusters nearby reports**
   - Searches within 150m radius
   - Same category required

4. **System assigns department** (GPT-4o-mini text)
   - Based on category and description

5. **Report returned** with cluster and department info

6. **Monitor Progress**
   ```
   GET /api/reports?status=open
   ```

7. **Update Status**
   ```
   PATCH /api/reports/:id/status
   ```

8. **Check Ward Statistics**
   ```
   GET /api/wards/stats
   ```

9. **Escalate Stale Issues**
   ```
   POST /api/escalate-check
   ```

---

## Rate Limiting
Not implemented yet. Recommended for production.

## Authentication
Not implemented yet. Recommended for production.

## CORS
Currently allows all origins. Configure for production security.
