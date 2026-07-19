# RoadPulse — Quick Start (Copy & Paste)

## TL;DR — 4 Simple Steps

### Step 1: Setup Environment
```bash
cp .env.example .env
# Edit .env and add:
#   OPENAI_API_KEY=sk-your-key
#   DATABASE_URL=postgresql://user:pass@localhost:5432/roadpulse
```

### Step 2: Install Backend Dependencies
```bash
npm install
```

### Step 3: Start Backend (Terminal 1)
```bash
npm run dev
```
→ Runs on `http://localhost:3000`

### Step 4: Start Frontend (Terminal 2)
```bash
cd frontend
npm install
npm start
```
→ Opens `http://localhost:3001` (or 3000 if backend moved)

---

## That's It!

Both servers now run. Visit http://localhost:3001 and start submitting reports.

---

## If Frontend is Not in Separate Directory

If `frontend_*.tsx` files are in root:

```bash
# From root, set up frontend folder
mkdir -p frontend
cp frontend_*.tsx frontend_*.ts frontend_package.json frontend/
cd frontend
mv frontend_package.json package.json
npm install
npm install lucide-react tailwindcss postcss autoprefixer
npm start
```

---

## One-Liner (If Everything is Set Up)

**Terminal 1:**
```bash
npm run dev
```

**Terminal 2:**
```bash
cd frontend && npm start
```

---

## Common Issues

| Issue | Fix |
|-------|-----|
| Port 3000 already in use | Frontend will use 3001 automatically |
| "Cannot connect to database" | Check DATABASE_URL in .env, ensure PostgreSQL is running |
| "OPENAI_API_KEY not found" | Add key to .env from https://platform.openai.com/api-keys |
| "lucide-react not found" | `npm install lucide-react` in frontend/ |
| TypeScript errors | Run `npm install` to ensure all types are installed |

---

## Verify It's Working

1. Backend: `curl http://localhost:3000/api/reports`
2. Frontend: Open browser to http://localhost:3001
3. Submit a report with a photo
4. See confirmation screen appear

Done! ✅
