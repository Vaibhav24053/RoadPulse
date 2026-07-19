# Package.json Scripts Fix — Root-Level Files

## Changes Made

Updated `package.json` scripts to point to correct root-level file paths (not `src/`).

---

## Before → After

| Script | Before | After |
|--------|--------|-------|
| **dev** | `ts-node src/index.ts` | `ts-node index.ts` |
| **lint** | `eslint src/**/*.ts` | `eslint **/*.ts --exclude node_modules` |
| **build** | `tsc` | `tsc` (unchanged) |
| **type-check** | `tsc --noEmit` | `tsc --noEmit` (unchanged) |
| **start** | `node dist/index.js` | `node dist/index.js` (unchanged) |

---

## Explanation

### Why the Change?

The project structure has all backend files at the **root level**, not in a `src/` subdirectory:

```
project-root/
├── index.ts          ← Entry point (was looking for src/index.ts)
├── app.ts
├── reportService.ts
├── reports.ts
├── clusters.ts
├── escalation.ts
├── wards.ts
├── database.ts
├── openai.ts
├── haversine.ts
├── image.ts
└── package.json
```

The original `package.json` assumed a `src/` folder structure that doesn't exist.

---

## Updated Scripts

### `npm run dev`
- **Old:** `ts-node src/index.ts` ❌ (file not found)
- **New:** `ts-node index.ts` ✅ (correct location)
- **Purpose:** Start development server with TypeScript hot reload

### `npm run lint`
- **Old:** `eslint src/**/*.ts` ❌ (only checks non-existent src/ folder)
- **New:** `eslint **/*.ts --exclude node_modules` ✅ (checks all root-level .ts files)
- **Purpose:** Run ESLint on all TypeScript files in project

### `npm run build`
- **Status:** ✅ No change needed
- **Purpose:** Compile TypeScript to `dist/` using `tsc`

### `npm run type-check`
- **Status:** ✅ No change needed
- **Purpose:** Run TypeScript type checking without emitting files

### `npm start`
- **Status:** ✅ No change needed
- **Purpose:** Run compiled production server from `dist/index.js`

---

## Testing the Fix

```bash
# Test dev script now works
npm run dev
# Expected: Server starts on http://localhost:3000

# Test build still works
npm run build
# Expected: Creates dist/ folder with compiled JavaScript

# Test lint works with root files
npm run lint
# Expected: Checks all .ts files at root level

# Test type-check still works
npm run type-check
# Expected: TypeScript validation passes
```

---

## File Updated

- ✅ `package.json` (lines 6-12)

---

## Next Steps

You can now safely run:

```bash
npm run dev
```

This will start the backend dev server using the correct entry point at `./index.ts`.
