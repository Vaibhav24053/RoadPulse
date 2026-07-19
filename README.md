# RoadPulse Backend API - Complete Implementation

This is the complete backend implementation for RoadPulse, a community-driven road infrastructure intelligence platform using Node.js, Express, PostgreSQL, and OpenAI's GPT-4o-mini vision API.

## 📋 Project Overview

RoadPulse provides a REST API for:
- Submitting road infrastructure issue reports with photos
- AI-powered validation of photos against reported categories
- Automatic geographic clustering of nearby issues
- Intelligent department assignment using AI reasoning
- Real-time statistics and ward-level aggregation

## 🏗️ Architecture

### Technology Stack
- **Runtime**: Node.js (TypeScript)
- **Framework**: Express.js
- **Database**: PostgreSQL with pg client
- **AI**: OpenAI GPT-4o-mini (vision + text)
- **Image Processing**: Base64 validation
- **Geolocation**: Haversine distance formula
- **ID Generation**: UUID v4

### Core Components

#### 1. Configuration Layer (`src/config/`)
- **database.ts** - PostgreSQL connection pool with error handling
- **openai.ts** - OpenAI client initialization

#### 2. Utility Layer (`src/utils/`)
- **haversine.ts** - Calculates geographic distance between coordinates
- **image.ts** - Validates and processes base64 image data

#### 3. Business Logic (`src/services/`)
- **reportService.ts** - Core service with:
  - Photo validation against category using GPT-4o-mini vision
  - Nearby cluster detection (within 150m radius)
  - Automatic cluster creation or attachment
  - AI-powered department assignment
  - Report enrichment with related data

#### 4. API Routes (`src/routes/`)
- **reports.ts** - Report CRUD operations
- **clusters.ts** - Cluster queries
- **escalation.ts** - Automatic escalation of old issues
- **wards.ts** - Ward statistics aggregation

#### 5. Application Entry (`src/`)
- **app.ts** - Express app setup with routes and middleware
- **index.ts** - Server startup

## 🚀 Setup & Installation

### Prerequisites
- Node.js >= 16
- PostgreSQL >= 12
- OpenAI API key

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Edit `.env` with:
```env
OPENAI_API_KEY=sk-your-key-here
DATABASE_URL=postgresql://user:password@localhost:5432/roadpulse
NODE_ENV=development
PORT=3000
```

### 3. Database Setup
Apply the migration to add AI columns:
```bash
psql -d roadpulse < 002_add_ai_columns.sql
```

### 4. Start Development Server
```bash
npm run dev
```

Server will be available at `http://localhost:3000`

## 📡 API Endpoints

### Reports
#### POST /api/reports
Create a new report with AI validation and clustering

**Request:**
```json
{
  "category": "pothole",
  "photo_url": "https://...",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "description": "Large pothole on main road",
  "reporter_id": "user123"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "category": "pothole",
  "photo_url": "https://...",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "description": "Large pothole on main road",
  "reporter_id": "user123",
  "status": "open",
  "needs_review": false,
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
  },
  "created_at": "2024-01-15T10:30:00Z"
}
```

#### GET /api/reports?category=pothole&status=open&ward=Ward%205
Get reports with optional filters

**Response (200):**
```json
[
  { ... report objects ... }
]
```

#### PATCH /api/reports/{id}/status
Update report status and set resolved_at if resolved

**Request:**
```json
{
  "status": "resolved"
}
```

**Response (200):**
```json
{
  ...report with updated status...
}
```

### Clusters
#### GET /api/clusters
Get all clusters with department information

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
    "ai_reasoning": "Multiple potholes reported in commercial area",
    "department": {
      "id": "municipal_road",
      "name": "Municipal Road Department"
    }
  }
]
```

### Escalation
#### POST /api/escalate-check
Find and escalate reports older than specified days

**Request (optional):**
```json
{
  "days_old": 60
}
```

**Response (200):**
```json
{
  "message": "Escalated 5 reports older than 60 days",
  "escalated_count": 5
}
```

### Ward Statistics
#### GET /api/wards/stats
Get aggregated statistics for all wards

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
  }
]
```

## 🤖 AI Integration

### GPT-4o-mini Vision Validation
When a report is created:
1. Photo (URL or base64) is sent to GPT-4o-mini vision API
2. Model analyzes if photo matches claimed category
3. Returns confidence score (0-100)
4. If confidence < 50%, `needs_review` is set to true
5. Human review required before processing

**Categories:**
- **pothole** - Hole or depression in road surface
- **waterlogging** - Standing water or flooding
- **accident** - Vehicle collision or damage
- **signal_failure** - Traffic light malfunction
- **blocked_road** - Obstruction preventing passage

### Department Assignment
After validation, GPT-4o-mini assigns departments:
- **Traffic Police** - Accidents, signal failures, traffic issues
- **Municipal Road Department** - Potholes, blocked roads, damage
- **Drainage Department** - Waterlogging, flooding

AI generates reasoning for the assignment and stores it in cluster records.

## 🗺️ Geographic Features

### Clustering Algorithm
1. New report submitted with lat/lng and category
2. Query finds existing clusters of same category
3. Calculate Haversine distance to each cluster
4. If any cluster within 150m radius, attach report
5. If no nearby cluster, create new cluster at report location
6. Increment report_count for existing clusters

### Haversine Formula
Accurately calculates distance between two geographic points accounting for Earth's curvature.

## 📊 Database Schema

### Tables Enhanced
- **reports** - Added `needs_review` (BOOLEAN, default false)
- **clusters** - Added `ai_reasoning` (TEXT, nullable)

### Key Relationships
- reports.cluster_id → clusters.id
- reports.department_assigned → departments.id
- clusters queried by category + location

## ⚠️ Error Handling

### HTTP Status Codes
- **201** - Report created successfully
- **200** - Successful GET/PATCH
- **400** - Invalid input (validation errors)
- **404** - Resource not found
- **500** - Server error (OpenAI failures handled gracefully)

### Error Response Format
```json
{
  "error": "Descriptive error message"
}
```

### OpenAI Failures
- API errors are logged but don't crash the app
- Returns 500 with meaningful error message
- Connection timeouts handled gracefully

## 🧪 Testing

### Manual Testing with curl

**Create Report:**
```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "photo_url": "https://example.com/pothole.jpg",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "description": "Large pothole on main road"
  }'
```

**Get Reports:**
```bash
curl http://localhost:3000/api/reports?category=pothole&status=open
```

**Update Status:**
```bash
curl -X PATCH http://localhost:3000/api/reports/{id}/status \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

## 📁 File Structure

```
.
├── package.json                 # Dependencies and scripts
├── .env.example                 # Environment template
├── tsconfig.json                # TypeScript config
├── 002_add_ai_columns.sql       # Database migration
├── BACKEND_SETUP.md             # Setup instructions
├── README.md                    # This file
│
└── src/
    ├── config/
    │   ├── database.ts          # PostgreSQL pool
    │   └── openai.ts            # OpenAI client
    │
    ├── utils/
    │   ├── haversine.ts         # Distance calculation
    │   └── image.ts             # Image validation
    │
    ├── services/
    │   └── reportService.ts     # Business logic
    │
    ├── routes/
    │   ├── reports.ts           # Report endpoints
    │   ├── clusters.ts          # Cluster endpoints
    │   ├── escalation.ts        # Escalation endpoint
    │   └── wards.ts             # Ward stats endpoint
    │
    ├── app.ts                   # Express app
    └── index.ts                 # Server entry
```

## 🔧 Configuration

### Environment Variables
- `OPENAI_API_KEY` - Your OpenAI API key
- `DATABASE_URL` - PostgreSQL connection string
- `NODE_ENV` - Set to 'development' or 'production'
- `PORT` - Server port (default: 3000)

### TypeScript
- Target: ES2020
- Module: CommonJS
- Strict type checking enabled
- Output directory: `dist/`

## 📝 Development Scripts

```bash
npm run dev          # Start dev server with ts-node
npm run build        # Compile TypeScript to dist/
npm start            # Run compiled JavaScript
npm run type-check   # Type check without emitting
npm run lint         # Lint TypeScript files (requires eslint)
```

## 🎯 Key Features

✅ AI-powered photo validation against categories
✅ Automatic geographic clustering
✅ Intelligent department assignment
✅ Real-time ward statistics
✅ Automatic escalation of old issues
✅ Anonymous reporting support
✅ Base64 and URL-based image support
✅ Comprehensive error handling
✅ Full TypeScript support
✅ Production-ready PostgreSQL integration

## 🚧 Future Enhancements

- Image compression and optimization
- Bulk report uploads
- WebSocket real-time updates
- Report history and audit trails
- Department workflow management
- Mobile-friendly image uploads
- Rate limiting and authentication
- Caching layer (Redis)
- File upload to cloud storage (S3)

## 📄 License

ISC

## 👥 Support

For issues or questions about the RoadPulse backend, please refer to the project documentation or contact the development team.
