# RoadPulse Dashboard - Visual Reference

## 🎯 Dashboard Layout Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│  RoadPulse Dashboard                                  Real-time monitoring│
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │   🔴     │  │   🟠     │  │   🟢     │  │   ⏱️     │               │
│  │   12     │  │    5     │  │   28     │  │   48h    │               │
│  │ Open     │  │ In Work  │  │ Resolved │  │ Avg Time │               │
│  │ Issues   │  │          │  │          │  │          │               │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘               │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ⚠️  PENDING >60 DAYS                                    [3 items]     │
│  ├─ 🟦 Waterlogging        (ID: abc123)                             │
│  ├─ 🟥 Accident            (ID: def456)                             │
│  └─ 🟧 Blocked Road        (ID: ghi789)                             │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────┐  ┌──────────────────┐    │
│  │                                         │  │    FILTERS       │    │
│  │                                         │  │                  │    │
│  │         INTERACTIVE MAP                 │  │  Category:       │    │
│  │                                         │  │  ┌──────────────┐│    │
│  │      🔴 Cluster Markers                 │  │  │ All ▼        ││    │
│  │      (Color by Status)                  │  │  └──────────────┘│    │
│  │                                         │  │                  │    │
│  │                                         │  │  Status:         │    │
│  │  • Red = Open                           │  │  ┌──────────────┐│    │
│  │  • Orange = In Progress                 │  │  │ All ▼        ││    │
│  │  • Green = Resolved                     │  │  └──────────────┘│    │
│  │  • Dark Red = Escalated                 │  │                  │    │
│  │                                         │  │  Reports: 45     │    │
│  │                                         │  │  (filtered)      │    │
│  │                                         │  │                  │    │
│  └─────────────────────────────────────────┘  └──────────────────┘    │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  REPORTS (Showing 15 of 45)                                            │
│                                                                         │
│  Category         Status         Department      Date        Action   │
│  ──────────────────────────────────────────────────────────────────   │
│  🟦 Waterlogging  [Open]        PWD             Jan 15      View map │
│  🟥 Pothole       [Open]        Municipal Corp  Jan 14      View map │
│  🟧 Signal Fail   [In Progress] Traffic        Jan 13      View map │
│  🔶 Blocked Road  [Resolved]    PWD            Jan 12      View map │
│  🟦 Waterlogging  [Escalated]   PWD            Dec 15      View map │
│  ...                                                                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🎨 Color Scheme Reference

### Status Colors (On Map & Badges)
```
┌─────────────────────────────────────────┐
│ 🔴 OPEN                                 │
│ Status: red-500 (#ef4444)               │
│ Badge: bg-red-900/30, text-red-400      │
│ Meaning: Unresolved, needs attention    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🟠 IN PROGRESS                          │
│ Status: orange-500 (#f97316)            │
│ Badge: bg-orange-900/30, text-orange-400│
│ Meaning: Being worked on                │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🟢 RESOLVED                             │
│ Status: green-500 (#22c55e)             │
│ Badge: bg-green-900/30, text-green-400  │
│ Meaning: Fixed/Completed                │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🟣 ESCALATED (>60 days)                │
│ Status: red-900 (#7f1d1d - dark red)    │
│ Badge: bg-red-950/40, text-red-300      │
│ Meaning: Critical/Overdue                │
└─────────────────────────────────────────┘
```

### Category Icons & Colors
```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   🟦 GRAY    │  │   🟦 BLUE    │  │   🟥 RED    │  │   🟨 YELLOW  │
│   Pothole    │  │ Waterlogging │  │   Accident   │  │Signal Failure│
│ AlertCircle  │  │   Droplet    │  │AlertTriangle │  │     Zap      │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘

┌──────────────┐
│   🟧 ORANGE  │
│ Blocked Road │
│     Ban      │
└──────────────┘
```

---

## 📱 Responsive Breakpoints

### Desktop (1024px+)
```
┌──────────────────────────────────────────────────────┐
│ Header & Title                                       │
├────────┬───────┬───────┬────────┐                    │
│  Stat  │ Stat  │ Stat  │ Stat   │ (4 columns)       │
└────────┴───────┴───────┴────────┘                    │
┌──────────────────────────────────────────────────────┐
│ Escalated Alert (full width)                         │
├────────────────────────────┬────────────────────┐    │
│                            │                    │    │
│       MAP (2/3 width)      │  FILTERS (1/3)     │    │
│                            │                    │    │
│                            │                    │    │
├────────────────────────────┴────────────────────┤    │
│ REPORTS TABLE (full width)                       │    │
└─────────────────────────────────────────────────┘    │
```

### Tablet (768px+)
```
┌──────────────────────────────────────┐
│ Header & Title                       │
├───────┬───────┐                      │
│ Stat  │ Stat  │ (2 columns)          │
├───────┴───────┤                      │
│ Stat  │ Stat  │                      │
└───────┴───────┘                      │
┌──────────────────────────────────────┐
│ Escalated Alert                      │
┌──────────────────────────────────────┐
│ MAP (stacked)                        │
├──────────────────────────────────────┤
│ FILTERS (below map)                  │
├──────────────────────────────────────┤
│ REPORTS TABLE                        │
└──────────────────────────────────────┘
```

### Mobile (<768px)
```
┌──────────────┐
│ Header       │
├──────────────┤
│ Stat Card    │
├──────────────┤
│ Stat Card    │
├──────────────┤
│ Stat Card    │
├──────────────┤
│ Stat Card    │
├──────────────┤
│ Escalated    │
│ Alert        │
├──────────────┤
│ MAP          │
├──────────────┤
│ FILTERS      │
├──────────────┤
│ REPORTS      │
│ (scrollable) │
└──────────────┘
```

---

## 🎭 Interactive States

### Stat Cards
```
NORMAL STATE:
┌──────────────┐
│ 🔴          │
│ 12           │
│ Open Issues  │
└──────────────┘

LOADING STATE:
┌──────────────┐
│ ▓▓▓▓▓▓▓▓ 🌊  │  (pulse animation)
│ ▓▓▓▓▓▓▓▓      │  (skeleton)
│ ▓▓▓▓▓▓▓▓      │
└──────────────┘
```

### Buttons & Links
```
NORMAL:        HOVER:         ACTIVE:
┌────────┐     ┌────────┐     ┌────────┐
│ Submit │ --> │ Submit │ --> │ Submit │
└────────┘     └────────┘     └────────┘
orange-500    orange-600    orange-700
150ms ease transitions
```

### Table Rows
```
NORMAL:                   HOVER:
┌────────────────────┐   ┌────────────────────┐
│ Category | Status  │   │ Category | Status  │
└────────────────────┘   └────────────────────┘
text-gray-100           bg-gray-800/50
                        (highlighted)
```

### Status Badges
```
Pill-Shaped Tags:

[🔴 Open]     [🟠 In Progress]     [🟢 Resolved]     [🟣 Escalated]
```

### Category Badges
```
Circular Icons:

🟦  🟦 🟥 🟨 🟧
```

---

## 📊 Data Display Examples

### Stat Row Example
```
┌─────────┐┌─────────┐┌─────────┐┌──────────┐
│   🔴    ││   🟠    ││   🟢    ││   ⏱️     │
│   12    ││    5    ││   28    ││   48h    │
│  Open   ││  Work   ││Resolved ││ Avg Time │
└─────────┘└─────────┘└─────────┘└──────────┘
```

### Escalated Section Example
```
⚠️  PENDING >60 DAYS                              [3 items]

├─ 🟦 Waterlogging (ID: abc123)
├─ 🟥 Accident (ID: def456)
└─ 🟧 Blocked Road (ID: ghi789)

+0 more escalated items
```

### Table Row Example
```
┌─────────────────────────────────────────────────────────────┐
│ 🟦            │ [Open]    │ PWD        │ Jan 15  │ View map │
│ Waterlogging  │           │            │         │          │
└─────────────────────────────────────────────────────────────┘
```

### Map Marker Example
```
      [popup]
        │
        ▼
    ┌─────────┐
    │ Category│
    │Reports:5│
    │Dept:PWD │
    │[Open]   │
    │AI Info  │
    └─────────┘
        ▲
        │ (popup arrow)
     ╱──╲
    │ 🔴  │
    │     │  (32px colored circle)
     ╲──╱
    (white border, shadow)
```

---

## ✨ Key Visual Features

### Shadows & Depth
- Cards: `shadow-lg` (0 10px 15px rgba(0,0,0,0.1))
- Map markers: Drop shadow (0 2px 6px rgba(0,0,0,0.3))
- Buttons: Subtle elevation on hover

### Rounded Corners
- Cards: `rounded-lg` (12px)
- Buttons: `rounded-lg` (12px)
- Badges: `rounded-full` (50%)
- Map container: `rounded-lg` (12px)

### Typography Hierarchy
```
LARGEST:    h1 - "RoadPulse Dashboard"        (text-4xl, bold)
LARGE:      h2 - "Reports"                     (text-xl, semibold)
MEDIUM:     Section headers                    (text-lg, semibold)
NORMAL:     Body text                          (text-base, normal)
SMALL:      Labels & secondary                 (text-sm, medium)
TINY:       Hints & meta info                  (text-xs, normal)
```

### Spacing Rhythm
```
Margins:    mb-4, mb-6, mb-8 (vertical flow)
Padding:    p-4, p-6 (card interiors)
Gaps:       gap-4, gap-6 (grid/flex items)
```

---

## 🎯 User Experience Flow

### First Visit
1. Dashboard loads with skeleton states
2. Data fetches from backend
3. Map renders with markers
4. Stats populate with animations
5. Filters become interactive
6. Table shows initial list

### User Filters
1. Clicks category dropdown
2. Selects "Waterlogging"
3. Table re-filters instantly
4. Escalated section updates
5. Count shows "5 of 45 reports"
6. Map stays static (shows all)

### User Views Report on Map
1. User clicks "View on map" link
2. Report row highlights
3. Map marker corresponding to that report highlights
4. (In future: map could pan to that location)

### Loading Experience
- Cards show skeleton placeholder
- Pulse animation indicates loading
- Smooth fade-in when data loads

### Error Experience
- Clear error message displayed
- Red error box with icon
- Suggests checking connection
- User can retry by refreshing

---

## 🎨 Design System Values

**Consistency:**
- All cards use same styling
- All badges use same patterns
- All icons from lucide-react
- All colors from Tailwind palette

**Clarity:**
- High contrast text (gray-100 on charcoal)
- Color + text for status (not color-only)
- Clear visual hierarchy
- Descriptive labels

**Accessibility:**
- Semantic HTML
- Proper label associations
- Focus states on interactive elements
- Readable font sizes

**Performance:**
- Memoized calculations
- Smooth 60fps animations
- Optimized re-renders
- Lazy loading for map

---

This visual reference shows the complete design system and layout structure of the RoadPulse Dashboard. All components use consistent styling and spacing for a polished, professional appearance.
