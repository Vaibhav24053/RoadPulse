# RoadPulse Dashboard - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd frontend
npm install
```

### Step 2: Ensure Backend is Running
```bash
# In a separate terminal, from project root
npm run dev  # or your backend start command
# Backend should be on http://localhost:8000
```

### Step 3: Start the Frontend
```bash
# In frontend directory
npm start
```
Browser will open at http://localhost:3000

---

## 📍 Routes

| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | ReportSubmissionPage | Citizen report form |
| `/dashboard` | Dashboard | Public data visualization |

---

## ✨ Dashboard Features at a Glance

### Top Section: Key Metrics
- **Total Open Issues** - Red count of unresolved reports
- **In Progress** - Orange count of active work
- **Resolved** - Green count of completed issues
- **Avg Resolution Time** - Average hours to resolve

### Middle Section: Interactive Map
- See all reported issues as color-coded markers
- Red = Open, Orange = In Progress, Green = Resolved, Dark Red = Escalated
- Click any marker to see full details in a popup:
  - Category of issue
  - Number of reports in this cluster
  - Assigned department
  - AI reasoning for assignment

### Right Sidebar: Filters
- **Category Filter** - Filter by pothole, waterlogging, accident, signal failure, blocked road
- **Status Filter** - Filter by open, in_progress, resolved, escalated
- View count of matching reports in real-time

### Escalated Items Alert Box
- **RED HIGHLIGHTED SECTION** showing all issues pending >60 days
- Lists first 5 escalated items with category badges
- Shows "+X more" if there are additional escalated items
- Easy visibility for civic officials to prioritize critical cases

### Bottom Section: Reports Table
- See all reports matching your selected filters
- Columns: Category (with icon), Status (with color badge), Department, Created Date
- **"View on map" link** - Click to highlight that report on the map
- Hover over rows for highlighting effect

---

## 🎯 Typical Usage Scenarios

### Scenario 1: Monitor Open Potholes
1. Go to `/dashboard`
2. Select "pothole" in Category filter
3. Select "open" in Status filter
4. View all open potholes:
   - See them on the map
   - Check department assignments
   - View submission dates

### Scenario 2: Check Escalated Issues
1. Go to `/dashboard`
2. Look at the red "Pending >60 Days" section
3. See which issues haven't been resolved
4. Click "View on map" to see location
5. Note the department for follow-up

### Scenario 3: Track Progress
1. Go to `/dashboard`
2. View "Resolved" stat - see resolved issues count
3. View "In Progress" stat - see active work
4. Filter by "in_progress" status to see currently handled issues

### Scenario 4: Submit New Report
1. Click on `/` (home) route
2. Fill in the form:
   - Select issue category
   - Take/upload photo
   - Allow location access (or enter manually)
   - Add optional description
3. Click "Submit Report"
4. See confirmation with department assignment
5. Can click "Submit Another Report" to fill new form

---

## 🎨 Design Elements

### Colors
- **Background:** Deep charcoal (#0f0f12)
- **Cards:** Darker gray with subtle borders
- **Accent:** Bright orange for buttons and links
- **Status Colors:**
  - Red (#ef4444) = Open/Urgent
  - Orange (#f97316) = In Progress
  - Green (#22c55e) = Resolved
  - Dark Red (#7f1d1d) = Escalated/Critical

### Interactive Elements
- All buttons have hover effects
- Rows highlight on hover
- Smooth transitions on all interactions
- Loading states show skeleton animations

---

## 🔍 What the Dashboard Does

### Real-Time Data
The dashboard connects to three backend endpoints:

1. **GET /api/clusters**
   - Fetches all location clusters (grouped reports)
   - Shows on map as markers

2. **GET /api/reports**
   - Fetches individual report details
   - Populates the reports table

3. **GET /api/wards/stats**
   - Fetches aggregated statistics
   - Powers the top stats row

### Smart Filtering
- Filters work instantly (memoized for performance)
- Combine category and status filters
- "All" option removes filters
- Live report count updates

### Map Intelligence
- Auto-centers on first cluster (or Delhi if no data)
- Color-coded markers by status
- Click popups show cluster details
- "View on map" links focus specific reports

---

## ⚠️ Troubleshooting

### Dashboard Shows "Failed to load dashboard"
**Problem:** Backend API not running
**Solution:** 
```bash
npm run dev  # Start backend on localhost:8000
```

### Map Not Displaying
**Problem:** Leaflet CSS not loaded
**Solution:** Ensure `npm install` completed successfully

### No Clusters Showing
**Problem:** No data in database yet
**Solution:** 
1. Go to `/` and submit a test report
2. Return to `/dashboard` to see it appear

### Filters Not Working
**Problem:** Data not loaded yet
**Solution:** Wait for loading to complete (check Network tab in DevTools)

---

## 📊 Data You'll See

### Example Stats Row
```
Open Issues: 12
In Progress: 5
Resolved: 28
Avg Resolution Time: 48h
```

### Example Escalated Items (>60 days)
```
🚨 Pending >60 Days [3 items]
- Pothole (ID: abc123)
- Waterlogging (ID: def456)
- Blocked Road (ID: ghi789)
```

### Example Report Row
```
Category: Pothole | Status: Open | Dept: PWD | Date: Jan 15, 2024 | View on map
```

---

## 🛠️ Development Notes

### Adding New Features
- Components live in `frontend/src/`
- Main dashboard: `Dashboard.tsx`
- Data hook: `useClusterData.ts`
- Badge components: `StatusBadge.tsx`, `CategoryBadge.tsx`
- Routing: `App.tsx`

### Styling
- Uses Tailwind CSS classes
- Dark theme colors predefined
- Responsive breakpoints: sm (640px), md (768px), lg (1024px)

### Performance
- Memoized filters prevent unnecessary re-renders
- Parallel API calls with Promise.all
- Icons from lucide-react (optimized SVGs)

---

## ✅ You're All Set!

Your RoadPulse dashboard is ready to:
- ✅ Visualize all road infrastructure issues
- ✅ Help citizens report problems
- ✅ Show public statistics and trends
- ✅ Highlight critical overdue cases
- ✅ Provide beautiful, accessible UI

**Start with:** `npm start` in the frontend directory!

---

For questions or issues, check `DASHBOARD_IMPLEMENTATION.md` for detailed specifications.
