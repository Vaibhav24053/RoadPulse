# 📋 ROUTE ADVISORY FEATURE - MIGRATION APPLICATION INSTRUCTIONS

## Status: Backend Code Complete ✅ | Database Schema Pending ⏳

The backend code is fully implemented and on disk. Now the database schema needs to be updated.

---

## THE SQL MIGRATION

```sql
ALTER TABLE clusters ADD COLUMN route_advisory TEXT;
```

This is the ONLY SQL command needed to complete the database setup.

---

## How to Apply (Choose One Method)

### EASIEST: Using psql with SQL File
```bash
psql postgresql://neondb_owner:npg_elbOYj8T2Dfn@ep-quiet-king-awadrx0j-pooler.c-12.us-east-1.aws.neon.tech/neond -f 003_add_route_advisory.sql
```

Or with environment variable:
```bash
export DATABASE_URL="postgresql://neondb_owner:npg_elbOYj8T2Dfn@ep-quiet-king-awadrx0j-pooler.c-12.us-east-1.aws.neon.tech/neond"
psql $DATABASE_URL -f 003_add_route_advisory.sql
```

### DIRECT: Using psql with Command
```bash
psql postgresql://neondb_owner:npg_elbOYj8T2Dfn@ep-quiet-king-awadrx0j-pooler.c-12.us-east-1.aws.neon.tech/neond -c "ALTER TABLE clusters ADD COLUMN route_advisory TEXT;"
```

### INTERACTIVE: Using psql REPL
```bash
psql postgresql://neondb_owner:npg_elbOYj8T2Dfn@ep-quiet-king-awadrx0j-pooler.c-12.us-east-1.aws.neon.tech/neond
# Then type:
ALTER TABLE clusters ADD COLUMN route_advisory TEXT;
# Then exit with:
\q
```

### USING NODE.JS: Run Migration Script
```bash
node verify-and-migrate.js
```

---

## What Each Method Does

| Method | Tool | Result |
|--------|------|--------|
| psql + file | PostgreSQL CLI + SQL file | Applies migration directly |
| psql + command | PostgreSQL CLI | Applies migration directly |
| psql + interactive | PostgreSQL CLI REPL | Manual execution (interactive) |
| Node.js script | verify-and-migrate.js | Checks and applies if needed |

All methods do the same thing: add the `route_advisory TEXT` column to the clusters table.

---

## Expected Result

After applying migration, the clusters table will have this new column:

```
                         Table "public.clusters"
        Column         |           Type           | Collation | Nullable | Default
-----------------------+--------------------------+-----------+----------+---------
 id                    | uuid                     |           | not null |
 category              | report_category          |           | not null |
 center_latitude       | numeric                  |           | not null |
 center_longitude      | numeric                  |           | not null |
 report_count          | integer                  |           |          | 0
 status                | report_status            |           |          | 'open'
 department_assigned   | uuid                     |           |          |
 ward                  | character varying(255)   |           |          |
 ai_reasoning          | text                     |           |          |
 route_advisory        | text                     |           |          | ← NEW COLUMN
 created_at            | timestamp with time zone |           |          | CURRENT_TIMESTAMP
 updated_at            | timestamp with time zone |           |          | CURRENT_TIMESTAMP
```

---

## Verification (After Applying Migration)

Run this command to verify the column was created:

```bash
psql $DATABASE_URL -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='clusters' ORDER BY ordinal_position;"
```

Output should include:
```
   column_name    | data_type
------------------+-----------
 id               | USER-DEFINED
 category         | USER-DEFINED
 center_latitude  | numeric
 center_longitude | numeric
 report_count     | integer
 status           | USER-DEFINED
 department_assigned | uuid
 ward             | character varying
 ai_reasoning     | text
 route_advisory   | text           ← VERIFY THIS EXISTS
 created_at       | timestamp with time zone
 updated_at       | timestamp with time zone
```

---

## After Migration Is Applied

1. **Rebuild backend:**
   ```bash
   npm run build
   ```

2. **Start backend:**
   ```bash
   npm start
   ```

3. **Test the feature:**
   Submit a report via POST /api/reports endpoint
   Verify response includes `cluster.route_advisory` field

---

## Rollback (If Needed)

If you need to remove the column for any reason:

```bash
psql $DATABASE_URL -c "ALTER TABLE clusters DROP COLUMN route_advisory;"
```

---

## Current Implementation Status

### ✅ Backend Code - Complete
- generateRouteAdvisory() function: Written ✅
- Integration in createReport(): Written ✅
- API response includes route_advisory: Written ✅
- All code on disk: Verified ✅

### ⏳ Database Schema - Pending
- Migration file created: Yes ✅
- Migration SQL: `ALTER TABLE clusters ADD COLUMN route_advisory TEXT;`
- Migration applied to database: **NEEDS TO BE DONE**
- Column exists in database: **PENDING**

### 🎯 Next Step
Apply the database migration using one of the methods above.

---

## Support

If you encounter connection issues:

1. **Verify DATABASE_URL is set:**
   ```bash
   echo $DATABASE_URL
   ```

2. **Test database connection:**
   ```bash
   psql $DATABASE_URL -c "SELECT version();"
   ```

3. **If connection fails:**
   - Check that DATABASE_URL is correct
   - Verify network access to Neon database
   - Check credentials are valid

---

**Next Action:** Run one of the migration commands above to apply the database schema change.
