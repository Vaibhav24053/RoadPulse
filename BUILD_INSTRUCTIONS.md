# 🚀 RoadPulse Dashboard - Complete Build & Verification Instructions

## IMMEDIATE NEXT STEPS

### Step 1: Install Dependencies (2-5 minutes)

```bash
cd frontend
npm install
```

**What this does:**
- Downloads all packages from npm (leaflet, react-leaflet, react-router-dom, etc.)
- Creates node_modules/ folder (~400MB)
- Installs TypeScript and build tools
- Generates package-lock.json

**Expected output:**
```
added 1234 packages, and audited 1235 packages in 3m20s
```

**If you get peer dependency warnings**, they are safe to ignore or use:
```bash
npm install --legacy-peer-deps
```

---

### Step 2: Verify Installation

```bash
ls node_modules | head -20
```

Should show many folders including:
- leaflet/
- react-leaflet/
- react-router-dom/
- axios/
- typescript/

Or check specific packages:
```bash
npm ls leaflet react-leaflet react-router-dom
```

---

### Step 3: Start Backend (Separate Terminal Window)

```bash
# From project root (NOT frontend directory)
npm run dev
```

**Expected output:**
```
[1] npm run dev
[1] > roadpulse@1.0.0 dev
[1] > node backend/index.js
[1] Backend running on http://localhost:8000
```

**Verify backend is working:**
```bash
curl http://localhost:8000/api/clusters
```

Should return JSON array (may be empty if no data).

---

### Step 4: Start Frontend Dev Server

```bash
# From frontend directory (keep backend running in other terminal)
npm start
```

**Expected output:**
```
On Your Network:  http://192.168.x.x:3000

Compiled successfully!

You can now view roadpulse-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000

Note that the development build is not optimized.
To create a production build, use npm run build.
```

**Browser should automatically open to http://localhost:3000**

If not, manually open: http://localhost:3000

---

### Step 5: Test the Application

#### Test 1: Report Form Works

1. You should see the report submission form
2. **Select a category** (e.g., "Pothole")
3. **Upload a photo** (any image)
4. **Location** should auto-detect (or enter manually)
5. **Add description** (optional)
6. **Click "Submit Report"**
7. Should see **confirmation screen** with report details

#### Test 2: Navigation to Dashboard

1. Click browser back button or type in URL: http://localhost:3000/dashboard
2. Should see **"RoadPulse Dashboard"** heading
3. Should see **4 stat cards** (Open Issues, In Progress, Resolved, Avg Time)
4. Should see **interactive map** with OpenStreetMap tiles
5. Should see **filter dropdowns** (Category, Status)
6. Should see **reports table** below

#### Test 3: Dashboard Features

**Map:**
- Should show cluster markers as colored circles
- Colors match status (red=open, orange=in_progress, green=resolved, dark-red=escalated)
- Click marker → popup shows cluster details

**Stats:**
- Numbers should be large and bold
- Icons should display correctly
- If loading: skeleton cards animate

**Filters:**
- Category dropdown shows report categories
- Status dropdown shows report statuses
- Selecting filter → table updates instantly
- Report count shows filtered total

**Escalated Section** (if escalated reports exist):
- Red highlighted box appears
- Shows list of >60 day old reports
- Category badges display

**Table:**
- Shows individual reports
- Columns: Category (with icon), Status (colored), Department, Date, Actions
- "View on map" link works
- Rows highlight on hover

---

## Expected Results

### Browser Console (Press F12)

Should show:
- ✅ No red errors
- ✅ No "Cannot find module" errors
- ✅ No "TypeError" errors
- ⚠️ Warnings are OK (ESLint warnings, etc.)

### Network Tab (Press F12 → Network)

Should see:
- ✅ GET /api/clusters (200 status)
- ✅ GET /api/reports (200 status)
- ✅ GET /api/wards/stats (200 status)
- ✅ JS/CSS/images loading successfully

### Application Features

**Form Page (/):**
- [x] Category selector visible
- [x] Photo upload working
- [x] Location input visible
- [x] Description textarea visible
- [x] Submit button functional
- [x] Confirmation screen shows after submit

**Dashboard Page (/dashboard):**
- [x] Title "RoadPulse Dashboard" visible
- [x] 4 stat cards visible with numbers
- [x] Map container visible with OpenStreetMap
- [x] Filter panel on right side
- [x] Reports table visible below
- [x] Dark theme applied correctly
- [x] Orange accents on buttons/links

---

## File Structure Verification

After `npm install`, check:

```bash
# From frontend directory
ls -la

# Should show:
# node_modules/          ← Created by npm install
# src/
# public/
# package.json
# package-lock.json      ← Updated by npm install
# tsconfig.json
# README.md
# .gitignore
```

Check node_modules has Leaflet:
```bash
ls node_modules | grep -E "leaflet|react-leaf|react-route"

# Should show:
# leaflet
# react-leaflet
# react-router
# react-router-dom
```

---

## Troubleshooting During Install

### Issue: npm install hangs or is very slow

**Solution:**
```bash
# Cancel (Ctrl+C) and try with flags:
npm install --prefer-offline --no-audit --legacy-peer-deps
```

Or clear cache:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Issue: Port 3000 already in use

**Solution:**
```bash
# Use different port:
PORT=3001 npm start

# Or kill process using 3000:
# macOS/Linux:
lsof -i :3000
kill -9 <PID>

# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue: Backend not responding

**Solution:**
1. Check backend is running in other terminal
2. Test: `curl http://localhost:8000/api/clusters`
3. Look for error messages in backend terminal
4. Ensure backend started with `npm run dev`

### Issue: Map not showing clusters

**Solution:**
1. Submit a test report first (generates data)
2. Refresh dashboard page
3. Check Network tab for API calls
4. Check browser console for Leaflet errors

### Issue: Dashboard shows "Failed to load dashboard"

**Solution:**
1. Check browser console (F12 → Console)
2. Look for error message
3. Usually means backend not responding
4. Verify backend is running on localhost:8000

---

## Verification Commands

### After Installation Complete

```bash
# Check all packages installed
npm ls | head -30

# Check specific packages
npm ls leaflet react-leaflet react-router-dom typescript

# Verify versions
npm list leaflet
# Should show: leaflet@1.9.4

npm list react-leaflet
# Should show: react-leaflet@4.2.1

npm list react-router-dom
# Should show: react-router-dom@6.20.0

npm list typescript
# Should show: typescript@5.3.3
```

### After npm start

```bash
# In another terminal, check dev server is running:
curl http://localhost:3000

# Should return HTML (index.html content)
```

---

## Success Checklist

After running all commands, verify:

- [ ] `npm install` completed without errors
- [ ] `node_modules/` folder exists
- [ ] `npm start` launches successfully
- [ ] Browser opens to http://localhost:3000
- [ ] Form page loads with all fields
- [ ] Can navigate to /dashboard
- [ ] Dashboard page loads without errors
- [ ] Map container visible (may show just OSM tiles initially)
- [ ] 4 stat cards visible
- [ ] Filter dropdowns visible
- [ ] Reports table visible
- [ ] No red errors in console (F12)
- [ ] Network tab shows API calls (F12 → Network)
- [ ] Backend running on localhost:8000
- [ ] Can submit test report
- [ ] Dashboard updates with new report

**When all items above are checked: INSTALLATION COMPLETE** ✅

---

## What Each File Does

### Core Application Files

**App.tsx** - Routes dispatcher
- Routes "/" to ReportSubmissionPage
- Routes "/dashboard" to Dashboard

**index.tsx** - Entry point
- Wraps app with BrowserRouter
- Renders to #root

**Dashboard.tsx** - Main dashboard
- Fetches data from 3 endpoints
- Renders map, stats, filters, table
- ~400 lines

**useClusterData.ts** - Data hook
- Fetches clusters, reports, wardStats
- Handles loading, error states
- Parallel API calls

**ReportSubmissionPage.tsx** - Form page
- Wraps form and confirmation logic
- Shared with original app

**StatusBadge.tsx** - Status UI
- Colored badges for status

**CategoryBadge.tsx** - Category UI
- Icon badges for categories

---

## Production Build (Optional)

When ready to deploy:

```bash
# Create optimized production build
npm run build

# Output: build/ folder (3-5MB)
# Contents:
# - Minified JavaScript
# - Optimized CSS
# - Optimized images
# - Source maps
```

Upload `build/` folder to hosting (Netlify, Vercel, AWS, etc.)

---

## Quick Reference

```bash
# Install
cd frontend && npm install

# Start backend (separate terminal)
npm run dev

# Start frontend
npm start

# Build for production
npm run build

# Test the app
# Form: http://localhost:3000
# Dashboard: http://localhost:3000/dashboard

# Check for errors
# Browser console: F12 → Console
# Network tab: F12 → Network
```

---

## Expected Installation Time

- **npm install**: 2-5 minutes (first time)
- **npm start**: 30-60 seconds (compilation)
- **First page load**: 2-3 seconds

Total time from start to fully working: **5-10 minutes**

---

## Support

If something doesn't work:

1. **Check console errors**: F12 → Console tab
2. **Check network errors**: F12 → Network tab
3. **Verify backend**: `curl http://localhost:8000/api/clusters`
4. **Restart everything**: Stop npm start, stop backend, try again
5. **Clear cache**: `npm cache clean --force` then install again

---

**You're ready to start! Run these commands:**

```bash
cd frontend
npm install
```

**Then in another terminal:**
```bash
npm run dev
```

**Then back in frontend:**
```bash
npm start
```

**Then open http://localhost:3000** 🚀

