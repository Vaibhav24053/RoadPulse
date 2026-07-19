# RoadPulse — Startup Commands

## Prerequisites

Ensure you have:
- **Node.js** (v18+) and **npm** installed
- **PostgreSQL** (v12+) running locally or accessible
- **OpenAI API key** (for GPT-4o-mini vision validation)

---

## Quick Start (Copy & Paste)

### Terminal 1: Backend Server

```bash
# Navigate to project root
cd /path/to/roadpulse

# Install backend dependencies (if not done)
npm install

# Create .env file (if not already done)
cp .env.example .env

# Edit .env with your credentials
# - Add OPENAI_API_KEY
# - Set DATABASE_URL (PostgreSQL connection string)
# - Verify PORT=3000

# Start backend dev server
npm run dev
```

**Expected output:**
```
Server running on http://localhost:3000
Connected to PostgreSQL database
```

---

### Terminal 2: Frontend Dev Server

```bash
# Navigate to frontend directory (or create if using create-react-app structure)
# If frontend files are in root with frontend_ prefix, set up as below:

# Install frontend dependencies (if not done)
cd frontend
npm install
# OR if using root-level package:
npm install --save-dev lucide-react tailwindcss postcss autoprefixer

# Start frontend dev server
npm start
```

**Expected output:**
```
Compiled successfully!

You can now view roadpulse-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

**Note:** If frontend also uses port 3000, the dev server will prompt you to use a different port (typically 3001).

---

## Detailed Step-by-Step Setup

### Step 1: Backend Dependencies

```bash
# Navigate to root
cd /path/to/roadpulse

# Install all backend dependencies
npm install

# Verify installation (check node_modules exists)
ls node_modules
```

**Dependencies installed:**
- `express` — HTTP server
- `pg` — PostgreSQL client
- `openai` — GPT-4o-mini for photo validation
- `dotenv` — Environment variables
- `ts-node` — TypeScript execution
- `typescript` — TypeScript compiler

---

### Step 2: Environment Configuration

```bash
# Copy example env file
cp .env.example .env

# Edit .env (use your editor of choice)
nano .env
# OR
code .env
```

**Set these values:**

```env
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/roadpulse
NODE_ENV=development
PORT=3000
```

**How to get OpenAI API key:**
1. Go to https://platform.openai.com/api-keys
2. Create a new secret key
3. Paste it into `.env` (keep it secret!)

**PostgreSQL connection string format:**
```
postgresql://username:password@host:port/database_name
```

---

### Step 3: Database Setup

```bash
# Create PostgreSQL database (if not already done)
createdb roadpulse

# Run schema migration
psql -U your_user -d roadpulse -f roadpulse_schema.sql

# Verify tables created
psql -U your_user -d roadpulse -c "\dt"
```

---

### Step 4: Start Backend Server

```bash
# Terminal 1
npm run dev
```

**What happens:**
- TypeScript files in `src/` are compiled
- Server starts on `http://localhost:3000`
- All routes available:
  - `POST /api/reports` — Submit a report
  - `GET /api/reports` — Fetch reports with filters
  - `PATCH /api/reports/:id/status` — Update report status

**Verify it's working:**
```bash
# In another terminal, test the API
curl http://localhost:3000/api/reports
```

---

### Step 5: Frontend Setup

If frontend is in a separate directory:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Ensure lucide-react and tailwindcss are installed
npm install lucide-react tailwindcss postcss autoprefixer
```

If frontend files are in root with `frontend_` prefix, create a `frontend/` subdirectory:

```bash
# From project root
mkdir -p frontend
cp frontend_*.tsx frontend_*.ts frontend_package.json frontend/
cd frontend

# Rename package.json
mv frontend_package.json package.json

# Install
npm install
npm install lucide-react tailwindcss postcss autoprefixer
```

---

### Step 6: Start Frontend Dev Server

```bash
# Terminal 2 (from frontend/ directory)
npm start
```

**What happens:**
- React dev server starts with hot reload
- Opens browser at `http://localhost:3000` (or 3001 if 3000 is taken)
- Your citizen report form is ready to use
- API calls to `http://localhost:3000/api/reports` (backend)

---

## Complete Parallel Startup (Recommended)

**Terminal 1 — Backend:**
```bash
cd /path/to/roadpulse
npm install
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd /path/to/roadpulse/frontend
npm install
npm start
```

Both servers now run side-by-side:
- Backend API: `http://localhost:3000`
- Frontend UI: `http://localhost:3001` (if port 3000 taken by backend)

---

## Troubleshooting

### "Cannot find module 'ts-node'"
```bash
# Reinstall dependencies
npm install
npm install --save-dev ts-node
```

### "Cannot connect to database"
```bash
# Verify PostgreSQL is running
psql -U postgres -l

# Check DATABASE_URL in .env
cat .env | grep DATABASE_URL

# Test connection
psql "postgresql://user:password@localhost:5432/roadpulse"
```

### "OPENAI_API_KEY not found"
```bash
# Verify .env file exists and has key
cat .env | grep OPENAI_API_KEY

# If missing, get one from https://platform.openai.com/api-keys
```

### Frontend port already in use
```bash
# The dev server will prompt to use a different port
# OR manually specify port:
PORT=3001 npm start
```

### "Module lucide-react not found"
```bash
# Install missing dependency
npm install lucide-react
```

---

## Development Commands Reference

### Backend

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server (ts-node with hot reload) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server (production) |
| `npm run lint` | Check code with ESLint |
| `npm run type-check` | Verify TypeScript types |

### Frontend

| Command | Purpose |
|---------|---------|
| `npm start` | Start dev server with hot reload |
| `npm run build` | Create production build in `build/` |
| `npm test` | Run tests (Create React App) |

---

## Production Deployment (Future)

### Backend
```bash
npm run build
npm start
```

### Frontend
```bash
npm run build
# Serve build/ folder with static hosting (Vercel, Netlify, etc.)
```

---

## API Endpoints (for testing)

Once both servers are running, test the report submission:

```bash
# Create a report (replace localhost:3000 with your backend URL)
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "category": "pothole",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "base64_image": "iVBORw0KGgoAAAANS...",
    "description": "Large pothole on Main Street"
  }'

# Get all reports
curl http://localhost:3000/api/reports

# Filter by category
curl "http://localhost:3000/api/reports?category=pothole"
```

---

## Next Steps

1. ✅ Backend running on port 3000
2. ✅ Frontend running on port 3001 (or 3000)
3. ✅ Open browser to http://localhost:3001
4. ✅ Submit a report (category, photo, location, description)
5. ✅ See confirmation screen with department, AI reasoning, cluster info
6. ✅ API logs show POST request and response

Happy reporting! 🚀
