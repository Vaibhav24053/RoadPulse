# reportService.ts — Graceful Photo Validation Error Handling

## Summary

Wrapped `validatePhotoCategory()` call in a try-catch block to gracefully handle validation failures without throwing, ensuring reports can still be created even if photo validation fails.

---

## Changes Made — Lines 255-270

### Before:
```typescript
// Step 1: Validate photo matches category using GPT-4o-mini vision
const photoValidation = await validatePhotoCategory(
  input.photo_url || '',
  input.base64_image,
  input.category
);
const needsReview = photoValidation.confidence < CONFIDENCE_THRESHOLD;
```

### After:
```typescript
// Step 1: Validate photo matches category using GPT-4o-mini vision
let photoValidation: { confidence: number; reasoning: string };
try {
  photoValidation = await validatePhotoCategory(
    input.photo_url || '',
    input.base64_image,
    input.category
  );
} catch (error) {
  console.warn('Photo validation failed, marking for review:', error);
  photoValidation = {
    confidence: 0,
    reasoning: 'Photo validation failed: could not process image',
  };
}
const needsReview = photoValidation.confidence < CONFIDENCE_THRESHOLD;
```

---

## Behavior

**If validation succeeds:**
- Normal flow: `photoValidation` contains confidence and reasoning from GPT-4o-mini
- `needsReview` is true if confidence < 50%

**If validation fails (network error, invalid image, API error, etc.):**
- Error is caught and logged with `console.warn()`
- `photoValidation` is set to:
  - `confidence: 0` (lowest score)
  - `reasoning: 'Photo validation failed: could not process image'`
- `needsReview` becomes `true` (since 0 < 50%)
- Report creation continues without throwing
- Admin can review the flagged report later

---

## Benefits

✅ **Resilience:** API errors don't block report submission  
✅ **User Experience:** Citizens can submit reports even if photo validation fails  
✅ **Auditability:** Failed validations are logged and marked for review  
✅ **Graceful Degradation:** Report still created, just flagged for manual review  

---

## File Updated

- ✅ `reportService.ts` (lines 255-270 in `createReport()` function)

---

## Related Code

The `needs_review` flag is used:
- In response payload to flag reports to admin dashboard
- By admin to prioritize manual verification
- In database: `reports.needs_review` BOOLEAN column
