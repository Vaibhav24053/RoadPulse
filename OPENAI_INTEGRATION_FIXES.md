# OpenAI Integration Fixes — reportService.ts ✅

## Issues Fixed

### Issue 1: Image URL Format for OpenAI Vision API ✅

**Problem:** The imageSource was built incorrectly for base64 images:
```typescript
// WRONG - OpenAI doesn't accept this format
const imageSource = {
  type: 'base64',
  media_type: 'image/jpeg',
  data: base64Image,
};
```

**Solution:** Construct both base64 and URL cases as a single `{ url: string }` object, where base64 is converted to a data URI:
```typescript
// CORRECT - OpenAI expects this format
const imageUrl = base64Image
  ? `data:image/jpeg;base64,${base64Image}`
  : photoUrl;

const imageSource = { url: imageUrl };
```

---

### Issue 2: Retry Logic for Network Errors ✅

**Problem:** No retry logic for network-level errors; API calls fail immediately on connection issues.

**Solution:** Added retry mechanism in both `validatePhotoCategory()` and `getDepartmentAssignment()`:
- Retries once (up to 2 attempts total) on network errors
- 500ms delay between retries
- Doesn't retry on 400 Bad Request (validation errors)
- Falls back to existing error handling after retries exhausted

---

## Corrected validatePhotoCategory() Function

```typescript
export async function validatePhotoCategory(
  photoUrl: string,
  base64Image: string | undefined,
  category: string
): Promise<{
  confidence: number;
  reasoning: string;
}> {
  try {
    const imageUrl = base64Image
      ? `data:image/jpeg;base64,${base64Image}`
      : photoUrl;

    const imageSource = { url: imageUrl };

    let response;
    let retries = 0;
    while (retries < 2) {
      try {
        response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: imageSource,
                } as any,
                {
                  type: 'text',
                  text: `Analyze this image and determine if it plausibly shows a road infrastructure issue of category: "${category}". 
                  
                  Category definitions:
                  - pothole: A hole or depression in the road surface
                  - waterlogging: Standing water, flooding, or water accumulation on the road
                  - accident: Vehicle collision, damaged vehicles, or accident scene
                  - signal_failure: Traffic signal malfunction or light issue
                  - blocked_road: Obstruction preventing vehicle passage (debris, tree, barriers, etc.)
                  
                  Respond in JSON format:
                  {
                    "confidence": <number 0-100>,
                    "reasoning": "<brief explanation>"
                  }
                  
                  Be strict in validation - if the image doesn't clearly show the claimed issue, give a low confidence score.`,
                },
              ],
            },
          ],
          max_tokens: 200,
        });
        break;  // ← Success, exit retry loop
      } catch (err: any) {
        if (err.status === 400 || retries >= 1) {
          throw err;  // ← Don't retry on 400 or after max retries
        }
        retries++;
        await new Promise(resolve => setTimeout(resolve, 500));  // ← Wait 500ms before retry
      }
    }

    const content = response!.choices[0].message.content;
    if (typeof content !== 'string') {
      throw new Error('Unexpected response format from OpenAI');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from OpenAI response');
    }

    const result = JSON.parse(jsonMatch[0]);
    return {
      confidence: result.confidence || 0,
      reasoning: result.reasoning || 'No reasoning provided',
    };
  } catch (error) {
    console.error('Error validating photo category:', error);
    throw error;
  }
}
```

---

## Corrected getDepartmentAssignment() Function

```typescript
export async function getDepartmentAssignment(
  category: string,
  description: string
): Promise<{
  departmentId: string;
  departmentName: string;
  reasoning: string;
}> {
  try {
    // Fetch all departments to include in GPT prompt
    const deptResult = await query('SELECT id, name, category_mapping FROM departments ORDER BY name');
    const deptDescriptions = deptResult.rows
      .map((d: DepartmentRow) => `- ${d.name}: handles [${d.category_mapping.join(', ')}]`)
      .join('\n');

    let response;
    let retries = 0;
    while (retries < 2) {
      try {
        response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'user',
              content: `Based on the road infrastructure issue category and description, assign to the most appropriate department.

Category: ${category}
Description: ${description || 'No description provided'}

Available departments:
${deptDescriptions}

Respond in JSON format:
{
  "department_name": "<exact department name from list above>",
  "reasoning": "<brief explanation of why this department>"
}`,
            },
          ],
          max_tokens: 150,
        });
        break;  // ← Success, exit retry loop
      } catch (err: any) {
        if (err.status === 400 || retries >= 1) {
          throw err;  // ← Don't retry on 400 or after max retries
        }
        retries++;
        await new Promise(resolve => setTimeout(resolve, 500));  // ← Wait 500ms before retry
      }
    }

    const content = response!.choices[0].message.content;
    if (typeof content !== 'string') {
      throw new Error('Unexpected response format from OpenAI');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from OpenAI response');
    }

    const result = JSON.parse(jsonMatch[0]);
    
    // Find the matching department by name
    const selectedDept = deptResult.rows.find((d: DepartmentRow) => d.name === result.department_name);
    if (!selectedDept) {
      throw new Error(`Department not found: ${result.department_name}`);
    }

    return {
      departmentId: selectedDept.id,
      departmentName: selectedDept.name,
      reasoning: result.reasoning || 'Auto-assigned',
    };
  } catch (error) {
    console.error('Error getting department assignment:', error);
    throw error;
  }
}
```

---

## Changes Summary

| Function | Change | Lines |
|----------|--------|-------|
| `validatePhotoCategory()` | Image URL format fixed + retry logic added | 63-136 |
| `getDepartmentAssignment()` | Retry logic added | 177-251 |

---

## Behavior Changes

### validatePhotoCategory()
- **Before:** Failed immediately on network errors
- **After:** Retries once after 500ms on connection issues; fails on validation errors (400)

### getDepartmentAssignment()
- **Before:** Failed immediately on network errors
- **After:** Retries once after 500ms on connection issues; fails on validation errors (400)

### Image Format
- **Before:** `{ type: 'base64', media_type: 'image/jpeg', data: base64 }`
- **After:** `{ url: 'data:image/jpeg;base64,<base64>' }`

---

## Retry Logic Details

```typescript
let response;
let retries = 0;
while (retries < 2) {  // ← Allows 2 attempts total (0 and 1)
  try {
    response = await openai.chat.completions.create({...});
    break;  // ← Exit on success
  } catch (err: any) {
    if (err.status === 400 || retries >= 1) {
      throw err;  // ← Don't retry on validation errors or max retries
    }
    retries++;
    await new Promise(resolve => setTimeout(resolve, 500));  // ← Wait 500ms
  }
}
```

---

## Testing

To verify the fixes work:

1. **Test with base64 image:**
   - Submit a report with a photo
   - Photo should be converted to data URI and sent to OpenAI
   - OpenAI should accept the format without errors

2. **Test network resilience:**
   - Simulate network hiccup (kill connection briefly)
   - Request should retry after 500ms
   - Second attempt should succeed

3. **Test validation errors:**
   - Send invalid category
   - Should NOT retry (400 errors skip retry)
   - Should fail immediately with error

---

## Status: ✅ Complete

Both OpenAI integration issues are fixed:
- ✅ Image URL format matches OpenAI API specification
- ✅ Network retry logic handles transient failures
- ✅ Validation errors fail fast without retrying
- ✅ All error handling preserved
- ✅ Minimal targeted edits only

Backend is now more resilient to network hiccups! 🚀
