# Database Migration Application Guide

The route_advisory column needs to be added to the clusters table. Here are all available methods:

## Method 1: Direct SQL File via psql (Recommended)

```bash
psql postgresql://neondb_owner:npg_elbOYj8T2Dfn@ep-quiet-king-awadrx0j-pooler.c-12.us-east-1.aws.neon.tech/neond -f 003_add_route_advisory.sql
```

Or using DATABASE_URL environment variable:
```bash
psql $DATABASE_URL -f 003_add_route_advisory.sql
```

## Method 2: Direct SQL Command via psql

```bash
psql $DATABASE_URL -c "ALTER TABLE clusters ADD COLUMN route_advisory TEXT;"
```

## Method 3: Interactive psql

```bash
psql $DATABASE_URL
# Inside psql prompt:
ALTER TABLE clusters ADD COLUMN route_advisory TEXT;
\d clusters  # To verify
\q           # To exit
```

## Method 4: Node.js Migration Scripts

We've created several Node.js scripts that can apply the migration:

### Option 4a: Using verify-and-migrate.js
```bash
node verify-and-migrate.js
```
This will:
- Verify DATABASE_URL is set
- Connect to PostgreSQL
- Check if column already exists
- Apply migration if needed
- Verify column was created

### Option 4b: Using quick-migrate.js
```bash
node quick-migrate.js
```
Simple migration script with timeout handling.

### Option 4c: Using check-and-migrate.js
```bash
node check-and-migrate.js
```
Check schema and apply if needed.

### Option 4d: Using applyMigration.ts (TypeScript)
```bash
npx ts-node applyMigration.ts
```

### Option 4e: Using runMigration.ts (TypeScript)
```bash
npx ts-node runMigration.ts
```

## What Gets Created

```sql
ALTER TABLE clusters ADD COLUMN route_advisory TEXT;
```

This adds a new TEXT column to the clusters table:
- Column name: route_advisory
- Data type: TEXT (unlimited length)
- Nullable: YES (can be NULL)
- Default: NULL

## Verification

After applying migration, verify the column was created:

```bash
psql $DATABASE_URL -c "\d clusters"
```

You should see `route_advisory` in the column list.

## Rollback (if needed)

If you need to remove the column:
```bash
psql $DATABASE_URL -c "ALTER TABLE clusters DROP COLUMN route_advisory;"
```

---

## Current Database Connection

Based on .env file:
- Host: ep-quiet-king-awadrx0j-pooler.c-12.us-east-1.aws.neon.tech
- Database: neond
- Connection type: PostgreSQL via Neon

---

## Next Steps After Migration

1. Apply migration using any method above
2. Rebuild backend: `npm run build`
3. Start backend: `npm start`
4. Feature will be operational
