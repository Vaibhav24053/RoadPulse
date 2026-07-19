# Frontend Reorganization — Cleanup Checklist

## Files to Delete from Project Root

The following `frontend_*` files have been moved to `frontend/` and should now be deleted to avoid confusion:

```bash
# Run from project root to delete old files:

rm -f frontend_App.tsx
rm -f frontend_ConfirmationScreen.tsx
rm -f frontend_ReportSubmissionForm.tsx
rm -f frontend_ReportForm.tsx
rm -f frontend_CategorySelector.tsx
rm -f frontend_PhotoUpload.tsx
rm -f frontend_LocationInput.tsx
rm -f frontend_useReportSubmission.ts
rm -f frontend_useGeolocation.ts
rm -f frontend_api.ts
rm -f frontend_types.ts
rm -f frontend_index.tsx
rm -f frontend_index.html
rm -f frontend_package.json
rm -f frontend_tsconfig.json
rm -f frontend_.env.example
```

**Or on Windows (PowerShell):**
```powershell
Remove-Item frontend_App.tsx
Remove-Item frontend_ConfirmationScreen.tsx
Remove-Item frontend_ReportSubmissionForm.tsx
Remove-Item frontend_ReportForm.tsx
Remove-Item frontend_CategorySelector.tsx
Remove-Item frontend_PhotoUpload.tsx
Remove-Item frontend_LocationInput.tsx
Remove-Item frontend_useReportSubmission.ts
Remove-Item frontend_useGeolocation.ts
Remove-Item frontend_api.ts
Remove-Item frontend_types.ts
Remove-Item frontend_index.tsx
Remove-Item frontend_index.html
Remove-Item frontend_package.json
Remove-Item frontend_tsconfig.json
Remove-Item frontend_.env.example
```

---

## Verify Cleanup

After deletion, run:
```bash
# This should return NO results (no files matching frontend_)
ls -la | grep frontend_
```

Or on Windows:
```powershell
Get-ChildItem | Where-Object { $_.Name -like 'frontend_*' }
# Should return empty
```

---

## Verify New Structure

```bash
# Should show 16 files in frontend/
ls -la frontend/

# Should include these core files:
# - App.tsx
# - ConfirmationScreen.tsx
# - ReportSubmissionForm.tsx
# - ReportForm.tsx
# - index.tsx
# - index.html
# - package.json
# - useReportSubmission.ts
# - (and others)
```

---

## Backend Files — Confirm NOT Deleted

Verify these backend files are STILL in project root (untouched):
```bash
ls -la index.ts app.ts database.ts reportService.ts reports.ts clusters.ts escalation.ts wards.ts
```

All should be present and unchanged.

---

## Next: Start Development

```bash
# Terminal 1: Backend (from project root)
npm install
npm run dev

# Terminal 2: Frontend
cd frontend
npm install
npm start
```

Both servers will run side-by-side with clean organization! 🎉
