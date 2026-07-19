# reportService.ts — Structure Fixed ✅

## Issues Fixed

1. **Missing closing brace for findNearbyCluster()** — Added on line 174-175
2. **Duplicate getDepartmentAssignment() declaration** — Removed duplicate, kept single clean declaration
3. **Malformed return statement** — Fixed braces and structure
4. **Stray comment delimiter** — Removed extraneous `*/`

---

## Corrected getDepartmentAssignment() Function

```typescript
/**
 * Get department assignment and reasoning using GPT-4o-mini
 */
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
        break;  // ← Exit retry loop on success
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

## Function Structure

✅ **Proper try-catch wrapping** (lines 188-257)
✅ **Retry loop inside try block** (lines 197-229)
✅ **All variables in scope** (response, retries, content, result, selectedDept)
✅ **Clean closing braces** (line 257-258)
✅ **Both fixes preserved:**
- Image URL format: `{ url: 'data:image/jpeg;base64,...' }` (in validatePhotoCategory)
- Retry logic: Retries once with 500ms delay on network errors (in both functions)

---

## Verification

```typescript
// All variables now properly scoped:
const result = JSON.parse(jsonMatch[0]);           ✅ Line 241
const selectedDept = deptResult.rows.find(...);    ✅ Line 244
return { departmentId, departmentName, reasoning }; ✅ Lines 249-253
```

---

## Status: ✅ Complete

The file now compiles cleanly with:
- ✅ Correct function structure
- ✅ Proper scope for all variables
- ✅ Image URL format fix intact
- ✅ Retry logic intact
- ✅ No syntax errors

All OpenAI integration fixes preserved and structure corrected! 🚀
