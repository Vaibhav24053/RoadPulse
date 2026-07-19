# Create React App — Frontend Setup Guide

## ✅ Frontend Structure Now Correct

```
frontend/
├── public/
│   └── index.html             ← ✅ MOVED HERE (CRA standard location)
├── src/ (or root-level components)
├── App.tsx
├── index.tsx                  ← Entry point (imports App)
├── package.json
├── tsconfig.json
├── .env.example
└── (component files, hooks, utilities)
```

---

## ✅ index.html Verification

**Current location:** `frontend/public/index.html`  
**Root div:** ✅ Has `<div id="root"></div>`  
**DOCTYPE:** ✅ Correct  
**Meta tags:** ✅ Present (charset, viewport, theme-color, description)  
**Noscript:** ✅ Present  

**Status:** ✅ Ready for Create React App

---

## How Create React App Uses This Structure

Create React App (react-scripts) expects:
- `frontend/public/index.html` — HTML template ✅
- `frontend/src/index.tsx` — Entry point (but can be in root too)
- `frontend/package.json` — Dependencies ✅

The dev server will:
1. Start a webpack dev server
2. Load `frontend/public/index.html`
3. Inject the React app into `<div id="root"></div>`
4. Hot-reload on file changes

---

## Next: src/ Folder Setup (Optional)

Create React App typically expects a `src/` folder. You can optionally organize like this:

```
frontend/
├── public/
│   └── index.html                ← Entry HTML
├── src/                          ← OPTIONAL: Source folder
│   ├── index.tsx                 ← Entry point
│   ├── App.tsx
│   ├── components/
│   │   ├── ReportSubmissionForm.tsx
│   │   ├── ConfirmationScreen.tsx
│   │   └── (other components)
│   ├── hooks/
│   │   ├── useReportSubmission.ts
│   │   └── useGeolocation.ts
│   ├── utils/
│   │   ├── api.ts
│   │   └── types.ts
│   └── index.css                 ← Global styles
├── package.json
└── tsconfig.json
```

**Current setup also works** with files at root level of `frontend/` folder.

---

## Running Create React App

```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm start
# Opens http://localhost:3000
# Auto-reloads on file changes

# Build for production
npm run build
# Creates optimized build in frontend/build/

# Run tests
npm test

# Eject (one-way operation — not recommended)
npm run eject
```

---

## Environment Variables

Create a `frontend/.env` file (or edit `frontend/.env.example`):

```env
REACT_APP_API_URL=http://localhost:3000
```

**Note:** In Create React App, only environment variables starting with `REACT_APP_` are available in the browser.

Access in code:
```typescript
const API_URL = process.env.REACT_APP_API_URL;
```

---

## Troubleshooting

### Port 3000 Already in Use
```bash
# On macOS/Linux, specify a different port:
PORT=3001 npm start

# On Windows:
$env:PORT=3001; npm start
```

### Clear Cache
```bash
# Remove node_modules and lock file
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Hot Reload Not Working
```bash
# Restart the dev server:
npm start  # Ctrl+C to stop, then run again
```

---

## Production Deployment

```bash
# Build optimized production bundle
npm run build

# This creates frontend/build/ with:
# - Minified JavaScript
# - Optimized CSS
# - Static assets

# Deploy contents of frontend/build/ to:
# - Vercel, Netlify, GitHub Pages
# - Or static hosting (S3, CloudFront, etc.)
```

---

## File Structure Reference

| Location | Purpose | CRA Required? |
|----------|---------|---------------|
| `frontend/public/index.html` | HTML template | ✅ Yes |
| `frontend/package.json` | Dependencies | ✅ Yes |
| `frontend/src/index.tsx` | Entry point | No (can be root) |
| `frontend/tsconfig.json` | TypeScript config | No (auto-generated) |
| `frontend/.env` | Environment vars | No |
| `frontend/public/favicon.ico` | Favicon | No |
| `frontend/public/robots.txt` | SEO metadata | No |

---

## Status: ✅ Ready to Run

```bash
cd frontend
npm install
npm start
```

Your Create React App frontend is now properly configured! 🎉
