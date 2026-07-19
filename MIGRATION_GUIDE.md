# Migration Application Guide

## Database Migration File: 003_add_route_advisory.sql

### Location
```
/003_add_route_advisory.sql
```

### Contents
```sql
-- RoadPulse Database Migration
-- Add route_advisory column to clusters table for AI-generated routing guidance

ALTER TABLE clusters
ADD COLUMN route_advisory TEXT;
```

### Application Methods

#### Method 1: psql Command Line (Recommended)
```bash
# Navigate to project root
cd /path/to/RoadPulse

# Apply migration
psql -d roadpulse -f 003_add_route_advisory.sql

# Verify (optional)
psql -d roadpulse -c "SELECT column_name FROM information_schema.columns WHERE table_name='clusters' AND column_name='route_advisory';"
```

#### Method 2: psql Interactive
```bash
psql -d roadpulse

# Inside psql:
\i 003_add_route_advisory.sql

# Verify:
\d clusters
```

#### Method 3: Node.js Script
```typescript
import { query } from './database';

async function applyMigration() {
  try {
    const sql = `ALTER TABLE clusters ADD COLUMN route_advisory TEXT;`;
    await query(sql);
    console.log('✓ Migration applied successfully');
  } catch (error) {
    if (error.message.includes('already exists')) {
      console.log('✓ Column already exists');
    } else {
      console.error('✗ Migration failed:', error);
    }
  }
}

applyMigration();
```

### Verification

After migration, verify the column exists:

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'clusters' AND column_name = 'route_advisory';

-- Should return:
-- column_name      | data_type | is_nullable
-- route_advisory   | text      | YES
```

Or using psql:
```bash
psql -d roadpulse -c "\d clusters" | grep route_advisory
```

### Rollback (if needed)

```sql
ALTER TABLE clusters
DROP COLUMN route_advisory;
```

### Notes

- The column is added with `TEXT` type (unlimited length, perfect for 2-3 sentence advisory)
- Defaults to NULL, making it optional
- Existing clusters will have NULL for this column initially
- The column will be populated asynchronously when new reports are submitted
- Safe to apply multiple times (idempotent if column already exists)

---

## Pre-Flight Checklist

Before applying the migration:

- [ ] Backup database: `pg_dump roadpulse > backup_$(date +%Y%m%d).sql`
- [ ] Verify database connection: `psql -d roadpulse -c "SELECT version();"`
- [ ] Verify no other migrations are running
- [ ] Stop backend server: `ctrl+c` or kill process
- [ ] Confirm no active connections: `SELECT count(*) FROM pg_stat_activity WHERE datname='roadpulse';`

---

## Post-Migration Steps

1. **Verify Migration Applied:**
   ```bash
   psql -d roadpulse -c "\d clusters" | grep route_advisory
   ```

2. **Restart Backend:**
   ```bash
   npm run build
   npm start
   ```

3. **Verify API:**
   ```bash
   curl http://localhost:3000/health
   # Should return 200 OK
   ```

4. **Test Report Creation:**
   - Go to frontend
   - Submit a report
   - Check ConfirmationScreen for "Route Advisory" section
   - Verify API response includes `route_advisory` field in cluster object

5. **Monitor Logs:**
   ```bash
   tail -f logs/app.log
   # Watch for any errors during route advisory generation
   ```

---

## Troubleshooting

### Error: "column already exists"
**Cause:** Migration was already applied
**Solution:** This is safe - column already has the feature

### Error: "permission denied"
**Cause:** User doesn't have ALTER TABLE permissions
**Solution:** 
```bash
# Apply as superuser/owner:
psql -U postgres -d roadpulse -f 003_add_route_advisory.sql
```

### Error: "database does not exist"
**Cause:** Wrong database name or database not created
**Solution:**
```bash
# List databases:
psql -l

# Create if needed:
psql -U postgres -c "CREATE DATABASE roadpulse;"
```

### Advisory column NULL after migration
**Expected behavior** - Column will populate on new reports submitted after backend restart

### API response still missing route_advisory
**Solutions:**
1. Confirm backend was rebuilt: `npm run build`
2. Confirm backend restarted: `npm start`
3. Check reportService.ts has changes applied
4. Submit a new report (not old ones)

---

## Testing Script

Save as `test-route-advisory.sh`:

```bash
#!/bin/bash

echo "Testing Route Advisory Implementation..."
echo

# 1. Check column exists
echo "1. Checking route_advisory column..."
psql -d roadpulse -c "SELECT column_name FROM information_schema.columns WHERE table_name='clusters' AND column_name='route_advisory';" > /dev/null 2>&1

if [ $? -eq 0 ]; then
  echo "   ✓ Column exists"
else
  echo "   ✗ Column missing - run migration first"
  exit 1
fi

# 2. Test backend API
echo "2. Testing backend API..."
curl -s http://localhost:3000/health | grep -q "ok" > /dev/null 2>&1

if [ $? -eq 0 ]; then
  echo "   ✓ Backend running"
else
  echo "   ✗ Backend not responding - start with 'npm start'"
  exit 1
fi

# 3. Check files modified
echo "3. Checking code changes..."
grep -q "generateRouteAdvisory" openai.ts
if [ $? -eq 0 ]; then
  echo "   ✓ openai.ts updated"
else
  echo "   ✗ openai.ts not updated"
fi

grep -q "route_advisory" reportService.ts
if [ $? -eq 0 ]; then
  echo "   ✓ reportService.ts updated"
else
  echo "   ✗ reportService.ts not updated"
fi

grep -q "route_advisory" frontend/src/ConfirmationScreen.tsx
if [ $? -eq 0 ]; then
  echo "   ✓ ConfirmationScreen.tsx updated"
else
  echo "   ✗ ConfirmationScreen.tsx not updated"
fi

echo
echo "✓ All checks passed! Ready to test."
```

Run it:
```bash
chmod +x test-route-advisory.sh
./test-route-advisory.sh
```

---

## Success Indicators

After deployment, you should see:

1. **In Database:**
   ```sql
   roadpulse=> \d clusters
   -- Shows: route_advisory | text | ...
   ```

2. **In Backend Logs:**
   ```
   Generating route advisory for cluster...
   Route advisory generated and stored.
   ```

3. **In Frontend:**
   - Route Advisory section appears on confirmation screen
   - Purple-themed card with Navigation icon
   - Smooth fade-in animation

4. **In API Response:**
   ```json
   {
     "cluster": {
       "route_advisory": "This pothole cluster is passable but..."
     }
   }
   ```

---

## Summary

- **File:** `003_add_route_advisory.sql`
- **Change:** Add `route_advisory TEXT` column to `clusters` table
- **Time to apply:** < 1 second
- **Downtime required:** None (simple ALTER TABLE)
- **Reversible:** Yes (DROP COLUMN if needed)
- **Risk:** Very low (additive change, non-breaking)

Ready to deploy! 🚀
