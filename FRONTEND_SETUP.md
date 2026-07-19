# RoadPulse Frontend - Setup Instructions

## Quick Start

The frontend is a React application that connects to the backend API at `http://localhost:3000`.

### Prerequisites
- Node.js 16+
- npm or yarn

### Setup

1. **Create a new React project** (or use existing Create React App):
   ```bash
   npx create-react-app roadpulse-frontend --template typescript
   cd roadpulse-frontend
   ```

2. **Copy frontend files into your project**:
   - Copy `frontend_*.tsx` files to `src/` (rename removing `frontend_` prefix)
   - Copy `frontend_*.ts` files to `src/` (rename removing `frontend_` prefix)
   - Copy `frontend_.env.example` to `.env`
   - Copy `frontend_package.json` dependencies to your `package.json`
   - Copy `frontend_index.html` to `public/index.html`

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```env
   REACT_APP_API_URL=http://localhost:3000
   ```

5. **Start development server**:
   ```bash
   npm start
   ```
   
   Opens at `http://localhost:3000`

### File Organization (After Setup)

```
src/
├── App.tsx                    (from frontend_App.tsx)
├── index.tsx                  (from frontend_index.tsx)
├── types/
│   └── index.ts              (from frontend_types.ts)
├── utils/
│   └── api.ts                (from frontend_api.ts)
├── hooks/
│   └── useGeolocation.ts     (from frontend_useGeolocation.ts)
└── components/
    ├── ReportForm.tsx        (from frontend_ReportForm.tsx)
    ├── ConfirmationScreen.tsx (from frontend_ConfirmationScreen.tsx)
    ├── CategorySelector.tsx  (from frontend_CategorySelector.tsx)
    ├── PhotoUpload.tsx       (from frontend_PhotoUpload.tsx)
    └── LocationInput.tsx     (from frontend_LocationInput.tsx)

public/
└── index.html               (from frontend_index.html)
```

### Features

✅ **Report Submission**
- 5 category types with emoji icons
- Photo upload (converts to base64)
- Auto-geolocation with manual fallback
- Optional description

✅ **Confirmation Screen**
- Department assignment display
- AI routing reasoning
- Merged report count
- Under-review badge
- Report ID for tracking

✅ **Design**
- Dark theme (#0f0f0f)
- Orange accent (#ff8c42)
- Mobile-first (375px+)
- Fully responsive

### Testing

1. **Start backend** (if not already running):
   ```bash
   cd ..
   npm run dev
   ```

2. **Test submission flow**:
   - Select category
   - Upload photo (use any image file)
   - Allow/deny geolocation
   - Enter lat/long if needed
   - Add optional description
   - Click "Submit Report"

3. **Check confirmation screen**:
   - Department name should appear
   - AI reasoning text shown
   - If merged, merge count displayed
   - Report ID displayed

### API Connection

Frontend connects to backend at:
- `POST http://localhost:3000/api/reports`

Sends:
```typescript
{
  category: string
  base64_image: string
  latitude: number
  longitude: number
  description?: string
}
```

Receives:
```typescript
{
  id: string
  needs_review: boolean
  cluster?: { report_count, ai_reasoning }
  department?: { name }
}
```

### Browser Requirements

- Modern browser with Geolocation API support
- JavaScript enabled
- HTTPS (for production, geolocation requires it)

### Troubleshooting

**Geolocation not working:**
- Ensure geolocation permission granted
- In HTTPS only (localhost works in dev)
- Check browser console for errors

**Photo upload fails:**
- Image must be < 10MB
- Must be valid image format (JPG, PNG, GIF, WebP)
- Check browser console

**API errors:**
- Verify backend running on :3000
- Check `REACT_APP_API_URL` in `.env`
- Check network tab in DevTools

### Production Build

```bash
npm run build
```

Creates optimized build in `build/` directory. Deploy to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Your own server

### Environment

- `REACT_APP_API_URL` - Backend URL (default: http://localhost:3000)

## That's it!

Frontend is now ready to use. Connect it to the backend and start reporting infrastructure issues!

---

**Status:** ✅ Ready for development and testing

**Next:** Deploy to production or integrate with existing infrastructure
