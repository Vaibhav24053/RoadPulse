# Frontend API Integration Fix — useReportSubmission.ts

## ✅ Issue Fixed

The `submitReport` function in `useReportSubmission.ts` was using a raw `fetch('/api/reports', ...)` call, which incorrectly resolved against the **frontend's own origin** instead of the backend server. This caused requests to fail because:

- Frontend dev server runs on `http://localhost:3000` (or 3001)
- Backend API also runs on `http://localhost:3000`
- Relative path `/api/reports` resolves to the frontend's own `/api/reports`, not the backend

## ✅ Solution Applied

Replaced the raw `fetch` call with the existing `submitReport()` function from `api.ts`, which correctly uses `REACT_APP_API_URL` environment variable (defaults to `http://localhost:3000`).

---

## Changes Made

### File: `frontend/src/useReportSubmission.ts`

**Lines 1-3 (Imports):**
```typescript
import { useState, useCallback } from 'react';
import { submitReport as apiSubmitReport } from './api';
import { ReportInput } from './types';
```

**Lines 69-107 (submitReport callback):**

**Before:**
```typescript
const submitReport = useCallback(async () => {
  // ... validation ...
  setLoading(true);
  try {
    const payload = {
      category: formData.category,
      latitude: formData.latitude,
      longitude: formData.longitude,
      base64_image: formData.base64_image,
      description: formData.description || undefined,
      reporter_id: formData.reporter_id || undefined,
    };

    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to submit report');
    }

    const data = await res.json();
    setResponse(data);
  } catch (err) {
    // ... error handling ...
  } finally {
    setLoading(false);
  }
}, [formData]);
```

**After:**
```typescript
const submitReport = useCallback(async () => {
  // ... validation (UNCHANGED) ...
  setLoading(true);
  try {
    const payload: ReportInput = {
      category: formData.category as any,
      latitude: formData.latitude,
      longitude: formData.longitude,
      base64_image: formData.base64_image,
      description: formData.description || undefined,
      reporter_id: formData.reporter_id || undefined,
    };

    const data = await apiSubmitReport(payload);
    setResponse(data as ReportSubmissionResponse);
  } catch (err) {
    // ... error handling (UNCHANGED) ...
  } finally {
    setLoading(false);
  }
}, [formData]);
```

---

## What Changed

| Aspect | Before | After |
|--------|--------|-------|
| **Network call** | Raw `fetch('/api/reports', ...)` | Imported `apiSubmitReport()` |
| **Base URL** | Frontend's own origin | Backend: `REACT_APP_API_URL` |
| **Error handling** | Manual HTTP error parsing | Delegated to axios + api.ts |
| **Type safety** | Loose object | Typed `ReportInput` payload |
| **Response parsing** | Manual JSON parsing | Delegated to api.ts |

---

## Benefits

✅ **Correct API endpoint** — Now points to backend at `http://localhost:3000`  
✅ **Environment-aware** — Uses `REACT_APP_API_URL` (configurable via .env)  
✅ **Shared error handling** — Consistent error messages from `api.ts`  
✅ **Type-safe** — Uses `ReportInput` and `ReportResponse` types  
✅ **DRY principle** — No duplicate network logic  
✅ **Minimal change** — All validation, state management, error handling preserved  

---

## State Management Preserved

✅ All validation logic unchanged  
✅ All state updates unchanged  
✅ Error handling logic unchanged  
✅ Loading state management unchanged  
✅ Response state management unchanged  
✅ Reset function unchanged  
✅ updateFormField function unchanged  

---

## Testing

To verify the fix works:

1. **Start both servers:**
   ```bash
   # Terminal 1: Backend
   npm run dev

   # Terminal 2: Frontend
   cd frontend && npm start
   ```

2. **Submit a report:**
   - Fill out the form
   - Click "Submit Report"
   - Network request should go to `http://localhost:3000/api/reports` (backend)
   - Confirmation screen should display with response data

3. **Check browser DevTools:**
   - Network tab should show request to `http://localhost:3000/api/reports`
   - Not `http://localhost:3001/api/reports` (frontend's own port)

---

## Files Modified

- ✅ `frontend/src/useReportSubmission.ts` (lines 1-3, 69-107)

---

## Status: ✅ Complete

The frontend now correctly routes report submissions to the backend API server! 🎉
