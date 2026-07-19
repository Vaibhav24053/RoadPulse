# RoadPulse Frontend - Citizen Report Submission

A mobile-first React application for citizens to submit road infrastructure issue reports.

## 📋 Features

✅ **Report Submission Form**
- Category selector with icon buttons (pothole, waterlogging, accident, signal_failure, blocked_road)
- Photo upload with base64 conversion
- Auto-geolocation with manual latitude/longitude fallback
- Optional description textarea
- Form validation and error handling

✅ **Confirmation Screen**
- Department routing information
- AI reasoning explanation
- Merged report detection ("Merged with N other nearby reports")
- Under review badge for low-confidence photos
- Report ID for tracking

✅ **Mobile-First Design**
- Dark theme with orange accent (#FF8C42)
- Responsive layout (works on 375px+ width)
- Touch-friendly buttons and inputs
- Optimized scrolling and forms

✅ **Geolocation**
- Auto-captures user location on page load
- Graceful fallback to manual entry
- Shows auto-detection status

## 🚀 Installation

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:3000
```

## 🏃 Running

```bash
npm start
```

Frontend runs on `http://localhost:3000`

## 📁 Project Structure

```
Frontend Files (in root with frontend_ prefix):
├── frontend_package.json              # Dependencies
├── frontend_tsconfig.json             # TypeScript config
├── frontend_.env.example              # Environment template
├── frontend_types.ts                  # TypeScript interfaces
├── frontend_api.ts                    # API client
├── frontend_useGeolocation.ts         # Geolocation hook
├── frontend_CategorySelector.tsx      # Category buttons
├── frontend_PhotoUpload.tsx           # Image upload
├── frontend_LocationInput.tsx         # Location fields
├── frontend_ReportForm.tsx            # Main form
├── frontend_ConfirmationScreen.tsx    # Confirmation screen
├── frontend_App.tsx                   # Main app component
├── frontend_index.tsx                 # React entry point
├── frontend_index.html                # HTML template
└── frontend_README.md                 # This file
```

## 🔌 API Integration

Connects to backend at:
- **POST /api/reports** - Submit report

Request body:
```typescript
{
  category: "pothole" | "waterlogging" | "accident" | "signal_failure" | "blocked_road"
  base64_image: string
  latitude: number
  longitude: number
  description?: string
}
```

Response:
```typescript
{
  id: string
  category: string
  status: string
  needs_review: boolean
  cluster?: {
    report_count: number
    ai_reasoning: string
  }
  department?: {
    name: string
  }
}
```

## 🎨 Design System

### Colors
- Background Primary: #0f0f0f
- Background Secondary: #1a1a1a
- Accent: #ff8c42 (Orange)
- Text Primary: #ffffff
- Error: #ff6b6b
- Success: #4caf50

### Responsive Breakpoints
- Mobile: < 600px
- Tablet: 600px - 1000px
- Desktop: > 1000px

## 🌐 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- iOS Safari 14+
- Chrome Android 90+

## 🔒 Security

- Anonymous reporting (no user authentication)
- Base64 image encoding on client
- No sensitive data stored locally
- HTTPS recommended for production

## 📦 Build

```bash
npm run build
```

Creates optimized production build in `build/` directory.

## 🐛 Troubleshooting

### Geolocation not working
- Check if served over HTTPS (required in production)
- Ensure user grants location permission
- Check browser console for errors

### Photo upload fails
- Ensure image is < 10MB
- Check file is valid image format
- Verify CORS on backend

### API calls failing
- Verify `REACT_APP_API_URL` environment variable
- Check backend is running
- Check network tab in browser DevTools

## 📱 Mobile Optimization

- Touch-friendly tap targets (min 44x44px)
- Optimized for 375px width (iPhone SE)
- Responsive grid layouts
- Vertical scrolling only
- Large font sizes for readability

## ♿ Accessibility

- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus management
- Color contrast (WCAG AA)
- Mobile screen reader support

## 🚀 Deployment Options

### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Drag build/ folder to Netlify
```

### Docker
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18-alpine
RUN npm install -g serve
COPY --from=build /app/build /app/build
EXPOSE 3000
CMD ["serve", "-s", "build", "-l", "3000"]
```

## 📝 Environment Variables

- `REACT_APP_API_URL` - Backend API URL (default: http://localhost:3000)

## ✨ Future Enhancements

- [ ] Map view showing nearby clusters
- [ ] Photo compression before upload
- [ ] Offline support with service workers
- [ ] Multi-language support
- [ ] Camera capture with filters
- [ ] Report tracking dashboard
- [ ] Push notifications for status updates
- [ ] Social sharing of reports

## 📄 License

ISC

## 💡 Tips

**For Development:**
- Use React DevTools browser extension for debugging
- Check browser console for errors
- Use mobile device emulation in DevTools
- Test with real photos on mobile

**For Testing:**
- Test on actual mobile devices when possible
- Try different internet speeds (throttle in DevTools)
- Test geolocation permission dialogs
- Test form validation edge cases

## 📞 Support

For issues or questions, refer to the backend API documentation or contact the development team.

---

**Frontend Status:** ✅ Complete and ready for testing

Connect to backend at `http://localhost:3000` for full integration.
