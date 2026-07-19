# RoadPulse Backend - File Structure

Due to workspace symlink constraints, the following files have been created in the root directory but should be organized as follows in your project:

## Directory Structure

```
.
├── package.json                          ✓ Created
├── .env.example                          ✓ Created
├── tsconfig.json                         ✓ Created
├── 002_add_ai_columns.sql                ✓ Created (migration)
│
├── src/
│   ├── config/
│   │   ├── database.ts                   → database.ts (in root)
│   │   └── openai.ts                     → openai.ts (in root)
│   │
│   ├── utils/
│   │   ├── haversine.ts                  → haversine.ts (in root)
│   │   └── image.ts                      → image.ts (in root)
│   │
│   ├── services/
│   │   └── reportService.ts              → reportService.ts (in root)
│   │
│   ├── routes/
│   │   ├── reports.ts                    → reports.ts (in root)
│   │   ├── clusters.ts                   → clusters.ts (in root)
│   │   ├── escalation.ts                 → escalation.ts (in root)
│   │   └── wards.ts                      → wards.ts (in root)
│   │
│   ├── app.ts                            → app.ts (in root)
│   └── index.ts                          → index.ts (in root)
```

## Setup Instructions

1. Create the directory structure manually or by running:
   ```bash
   mkdir -p src/config src/utils src/services src/routes
   ```

2. Move files to proper locations:
   ```bash
   mv database.ts src/config/
   mv openai.ts src/config/
   mv haversine.ts src/utils/
   mv image.ts src/utils/
   mv reportService.ts src/services/
   mv reports.ts src/routes/
   mv clusters.ts src/routes/
   mv escalation.ts src/routes/
   mv wards.ts src/routes/
   mv app.ts src/
   mv index.ts src/
   ```

3. Update imports in the moved files to reflect new relative paths.

## Files Created

### Root Configuration Files
- **package.json** - Dependencies and scripts
- **.env.example** - Environment variable template
- **tsconfig.json** - TypeScript configuration
- **002_add_ai_columns.sql** - Database migration

### Core Files (to be moved to src/)

#### Config (src/config/)
- **database.ts** - PostgreSQL pool initialization
- **openai.ts** - OpenAI client setup

#### Utils (src/utils/)
- **haversine.ts** - Geographic distance calculation
- **image.ts** - Base64 image validation

#### Services (src/services/)
- **reportService.ts** - Report business logic with AI integration

#### Routes (src/routes/)
- **reports.ts** - POST/GET/PATCH reports endpoints
- **clusters.ts** - GET clusters endpoint
- **escalation.ts** - POST escalation check endpoint
- **wards.ts** - GET ward stats endpoint

#### Application (src/)
- **app.ts** - Express app initialization
- **index.ts** - Server entry point

## Next Steps

1. Move all files to their proper locations following the directory structure above
2. Install dependencies: `npm install`
3. Update environment variables in `.env`
4. Run migration: `psql -d roadpulse < 002_add_ai_columns.sql`
5. Start development server: `npm run dev`
