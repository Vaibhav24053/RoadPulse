# RoadPulse Frontend - Complete Setup & Build Guide

## Prerequisites

- **Node.js**: v16.x or higher (download from https://nodejs.org)
- **npm**: v8.x or higher (comes with Node.js)
- **Backend**: Running on http://localhost:8000

## Installation Steps

### Step 1: Navigate to Frontend Directory

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

**Note:** This may take 2-5 minutes on first install. npm will:
- Download all packages from package.json
- Install leaflet, react-leaflet, react-router-dom, and other dependencies
- Build native modules if needed
- Create node_modules/ folder (~400MB)

If you encounter peer dependency warnings, you can safely ignore them or use:
```bash
npm install --legacy-peer-deps
```

### Step 3: Verify Installation

Check that node_modules was created:
```bash
ls node_modules
```

Should show many folders including:
- leaflet/
- react-leaflet/
- react-router-dom/
- lucide-react/
- etc.

### Step 4: Start Backend (in separate terminal)

From project root:
```bash
npm run dev
# or your backend start command
```

Backend should be running on http://localhost:8000

Verify backend is working:
```bash
curl http://localhost:8000/api/clusters
```

Should return JSON (empty array if no data yet)

### Step 5: Start Frontend Development Server

From frontend directory:
```bash
npm start
```

This will:
1. Compile TypeScript and JSX
2. Bundle the application
3. Start development server
4. Automatically open browser to http://localhost:3000

### Step 6: Access the Application

- **Report Form**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard

---

## What to Expect

### On First Load

1. **Report Form** (/) loads with:
   - Category selector
   - Photo upload
   - Location input (geolocation or manual)
   - Description field
   - Submit button

2. **Dashboard** (/dashboard) loads with:
   - Loading skeletons (while fetching data)
   - 4 stat cards (will populate when data loads)
   - Interactive map (will show clusters when data loads)
   - Filter panel
   - Reports table

### Workflow Test

1. **Submit a test report**:
   - Go to http://localhost:3000
   - Select category (e.g., "Pothole")
   - Upload a photo
   - Allow location access (or enter manually)
   - Click "Submit Report"
   - See confirmation screen

2. **View on dashboard**:
   - Go to http://localhost:3000/dashboard
   - See the report appears as a marker on the map
   - See stats update
   - Try filtering by category/status
   - Click "View on map" to highlight report

---

## Troubleshooting

### npm install Fails

**Problem**: `npm ERR! code ERESOLVE`

**Solution**:
```bash
npm install --legacy-peer-deps
```

Or clear cache:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Port 3000 Already in Use

**Problem**: `Something is already listening on port 3000`

**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

### Backend Not Connecting

**Problem**: Dashboard shows "Failed to load dashboard"

**Solution**:
1. Verify backend is running: `curl http://localhost:8000/api/clusters`
2. Check backend URL in `src/useClusterData.ts` (should be `http://localhost:8000/api`)
3. Ensure backend CORS is configured to allow `http://localhost:3000`

### Map Not Displaying

**Problem**: Map container is blank

**Solution**:
1. Check browser console for errors (F12 → Console)
2. Ensure Leaflet CSS is loaded (should be automatic)
3. Check that clusters data is being fetched
4. Try refreshing page

### Slow Performance

**Problem**: Dashboard loads slowly

**Solution**:
1. Reduce number of reports in database
2. Check network tab in DevTools (F12 → Network)
3. Look for slow API calls
4. Ensure backend is optimized

---

## Build for Production

### Create Production Build

```bash
npm run build
```

This creates an optimized `build/` folder (3-5MB):
- JavaScript bundled and minified
- CSS optimized
- Assets optimized
- Source maps generated (optional)

### Serve Production Build Locally

```bash
npm install -g serve
serve -s build -l 3000
```

Or use Python:
```bash
cd build
python -m http.server 3000
```

### Deploy to Hosting

1. **Create build**:
   ```bash
   npm run build
   ```

2. **Upload contents of `build/` folder** to hosting:
   - Netlify (drag & drop)
   - Vercel (git integration)
   - AWS S3 + CloudFront
   - DigitalOcean App Platform
   - Any static hosting

3. **Configure backend URL** (if different from localhost):
   - Edit `src/useClusterData.ts`
   - Change `API_BASE` to production backend URL
   - Rebuild and redeploy

---

## Available Scripts

### `npm start`
- Start development server
- Auto-reload on file changes
- Opens browser to http://localhost:3000

### `npm run build`
- Create production-optimized build
- Outputs to `build/` folder
- Ready for deployment

### `npm test`
- Run test suite (if configured)
- Watch mode for TDD

### `npm run eject`
- **WARNING**: One-way operation!
- Exposes webpack configuration
- Only do this if you need full control

---

## Development Tips

### Hot Reloading

Changes to files are automatically detected and reloaded:
- TypeScript/TSX files
- CSS/Tailwind classes
- Static assets

No need to restart dev server (usually).

### Debugging

1. **Browser DevTools** (F12):
   - Console: See errors and logs
   - Network: Check API calls
   - Performance: Profile slow renders
   - Elements: Inspect DOM

2. **React DevTools**:
   - Install extension (Chrome/Firefox)
   - Inspect component hierarchy
   - Track state changes
   - Profile performance

3. **Console Logs**:
   ```typescript
   console.log('Debug value:', value);
   ```

### Making Changes

All files in `src/` are watched and automatically reloaded:

**File Structure**:
```
frontend/src/
├── Dashboard.tsx              - Main dashboard component
├── useClusterData.ts          - Data fetching hook
├── StatusBadge.tsx            - Status UI component
├── CategoryBadge.tsx          - Category UI component
├── ReportSubmissionPage.tsx   - Form page
├── App.tsx                    - Route dispatcher
├── index.tsx                  - Entry point
└── ... (other files)
```

**Edit any file, save, and see changes instantly!**

---

## Performance Optimization

### Bundle Size

Check bundle size:
```bash
npm run build -- --analyze
```

### Lazy Loading

Components can be code-split:
```typescript
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./Dashboard'));

<Suspense fallback={<div>Loading...</div>}>
  <Dashboard />
</Suspense>
```

### Image Optimization

- Use WebP format where possible
- Compress PNG/JPEG (TinyPNG)
- Serve appropriate sizes (responsive images)

---

## Testing

### Manual Testing

1. **Navigation**:
   - Click "/" → Form loads
   - Click "/dashboard" → Dashboard loads

2. **Form Submission**:
   - Select category → Save to state
   - Upload photo → Show preview
   - Get location → Geolocation works
   - Submit → API call successful

3. **Dashboard Features**:
   - Stats display correctly
   - Map shows clusters
   - Filters work
   - Table updates
   - Escalated section appears

### Automated Testing (Optional)

```bash
npm test
```

Add tests in `src/Dashboard.test.tsx`, `src/Dashboard.test.tsx`, etc.

Example with React Testing Library:
```typescript
import { render, screen } from '@testing-library/react';
import { Dashboard } from './Dashboard';

test('renders dashboard title', () => {
  render(<Dashboard />);
  expect(screen.getByText('RoadPulse Dashboard')).toBeInTheDocument();
});
```

---

## Environment Variables

Create `.env.local` for local overrides:

```
REACT_APP_API_URL=http://localhost:8000
REACT_APP_MAP_CENTER_LAT=28.7041
REACT_APP_MAP_CENTER_LNG=77.1025
```

Use in code:
```typescript
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';
```

---

## Git Workflow

### Initial Commit

```bash
cd frontend
git add .
git commit -m "feat: add RoadPulse dashboard with routing and map"
git push
```

### Updates

```bash
# Check status
git status

# Stage changes
git add .

# Commit with descriptive message
git commit -m "feat: add escalated items section to dashboard"

# Push to remote
git push
```

---

## Documentation

- **Technical Spec**: See `DASHBOARD_IMPLEMENTATION.md`
- **Quick Start**: See `DASHBOARD_QUICKSTART.md`
- **Visual Reference**: See `DASHBOARD_VISUAL_REFERENCE.md`
- **File Inventory**: See `FRONTEND_FILE_INVENTORY.md`

---

## Support & Resources

### React
- Documentation: https://react.dev
- Hooks Guide: https://react.dev/reference/react/hooks

### React Router
- Documentation: https://reactrouter.com
- Examples: https://reactrouter.com/en/main/start/examples

### Leaflet
- Documentation: https://leafletjs.com
- React Leaflet: https://react-leaflet.js.org

### Tailwind CSS
- Documentation: https://tailwindcss.com
- Components: https://tailwindcss.com/docs/installation

### TypeScript
- Handbook: https://www.typescriptlang.org/docs
- React Guide: https://react-typescript-cheatsheet.netlify.app

---

## Common Issues Checklist

- [ ] Node.js v16+ installed
- [ ] npm install completed without errors
- [ ] Backend running on localhost:8000
- [ ] No port 3000 conflicts
- [ ] All source files present
- [ ] Dependencies in package.json
- [ ] TypeScript compiling (no red squiggles in editor)
- [ ] npm start launches browser
- [ ] Dashboard and form both load
- [ ] Can submit test report
- [ ] Dashboard fetches and displays data

---

**Setup is complete when all files load without errors and you can navigate between / and /dashboard!** ✅
