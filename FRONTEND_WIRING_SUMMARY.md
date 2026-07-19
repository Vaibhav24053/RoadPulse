# Frontend Wiring Summary — Report Submission App

## Overview
Successfully wired `ReportSubmissionForm` and `ConfirmationScreen` into the frontend entry point (`frontend_App.tsx`) with state management to toggle between form and confirmation views.

---

## File Changes

### **`frontend_App.tsx`** — Updated (42 lines)

**Architecture:**
- Uses the `useReportSubmission()` hook to manage all form state and API communication
- Tracks local `showConfirmation` state to control view toggle
- Acts as a simple orchestrator with minimal logic

**Key Features:**

1. **Hook Integration:**
   ```typescript
   const { response, reset } = useReportSubmission();
   ```
   - `response`: Contains full API response after successful submission
   - `reset()`: Clears form data, response, and errors for new reports

2. **Effect Hook:**
   ```typescript
   useEffect(() => {
     if (response) {
       setShowConfirmation(true);
     }
   }, [response]);
   ```
   - Automatically transitions to confirmation screen when `response` is available
   - Listens to `response` changes from the hook

3. **View Toggle Logic:**
   - **Initial state**: Shows `ReportSubmissionForm` (form view)
   - **After submission**: Shows `ConfirmationScreen` (confirmation view)
   - **"Submit Another"**: Calls `handleSubmitAnother()` → resets hook state + clears `showConfirmation`

4. **Callback Handlers:**
   - `handleSubmitSuccess()`: Currently no-op (hook handles submission internally)
   - `handleSubmitAnother()`: Resets entire state for new report submission

**Component Flow:**
```
App (top-level)
  └─ useReportSubmission() [state management]
     └─ ReportSubmissionForm (shows form, fills hook state)
        └─ [User submits]
           └─ Hook POSTs to /api/reports
              └─ Hook sets response
                 └─ useEffect triggers setShowConfirmation(true)
                    └─ App renders ConfirmationScreen
                       └─ [User clicks "Submit Another"]
                          └─ handleSubmitAnother() 
                             └─ reset() clears hook state
                                └─ setShowConfirmation(false)
                                   └─ Back to ReportSubmissionForm
```

---

## State Management Flow

### Initial Render
```
App
├─ response: null
├─ showConfirmation: false
└─ Renders: ReportSubmissionForm
```

### During Submission
```
ReportSubmissionForm
├─ Collects: category, latitude/longitude, base64_image, description
└─ Calls: useReportSubmission().submitReport()
   └─ Hook: POST /api/reports with form data
      └─ Hook: sets response = <API response>
         └─ useEffect detects response change
            └─ Sets showConfirmation = true
```

### Confirmation Screen Active
```
App
├─ response: { id, category, status, cluster, department, needs_review }
├─ showConfirmation: true
└─ Renders: ConfirmationScreen with response data
   ├─ Displays: department.name, cluster.ai_reasoning
   ├─ Shows: "Merged with X reports" if cluster.report_count > 1
   ├─ Shows: "Under Review" badge if needs_review = true
   └─ Button: "Submit Another Report" → handleSubmitAnother()
```

### After "Submit Another"
```
handleSubmitAnother()
├─ Calls: reset() from hook
│  ├─ Clears: formData, error, response
│  └─ Hook returns to initial state
└─ Calls: setShowConfirmation(false)
   └─ App re-renders: ReportSubmissionForm (fresh form)
```

---

## Default Home View

✅ **App.tsx is now the default/home view**
- When app loads, `ReportSubmissionForm` is displayed by default
- Mobile-first dark theme with orange accents
- User can immediately start reporting issues
- Geolocation auto-detects on mount; falls back to manual entry if needed

---

## Dependencies Required

- `react` (18+)
- `lucide-react` (for icons)
- `tailwindcss` (for styling)

---

## Usage in Your Project

**In your entry point (e.g., `index.html` + `frontend_index.tsx`):**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './frontend_App';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

That's it! The entire report submission flow is self-contained in `App.tsx`.

---

## Testing the Flow

1. **Load app**: Shows `ReportSubmissionForm`
2. **Select category**: Click pothole/waterlogging/accident/signal_failure/blocked_road icon
3. **Upload photo**: File input converts to base64
4. **Enter location**: Auto-detected or manual entry
5. **Add description** (optional): Text area
6. **Click Submit**: Form submits via hook, loading state shows
7. **API response**: Confirmation screen displays
8. **Click "Submit Another"**: Back to fresh form

---

## Files Touched

- ✅ `frontend_App.tsx` — Rewired with new hook and components (42 lines)
- ✅ `frontend_ReportSubmissionForm.tsx` — Already created, works seamlessly
- ✅ `frontend_ConfirmationScreen.tsx` — Already created, displays API response
- ✅ `frontend_useReportSubmission.ts` — Already created, provides hook
- ✅ `frontend_index.tsx` — No changes needed (already imports App)

---

## Next Steps (Optional Enhancements)

- Add toast notifications for errors/success
- Persist form state to localStorage if user navigates away
- Add analytics tracking on submission/confirmation
- Implement real-time location map display
- Add report history/tracking dashboard
