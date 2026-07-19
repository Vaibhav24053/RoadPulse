import 'dotenv/config';
import { query } from './database';

async function applyRouteAdvisoryMigration() {
  console.log('🔄 Route Advisory Migration');
  console.log('━'.repeat(50));
  
  try {
    // Step 1: Check if column already exists
    console.log('\n1️⃣ Checking if route_advisory column exists...');
    const checkResult = await query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'clusters' 
       AND column_name = 'route_advisory'`
    );

    if (checkResult.rows.length > 0) {
      console.log('   ✅ Column already exists - no action needed');
      console.log('\n✅ Migration complete (idempotent)');
      process.exit(0);
    }

    // Step 2: Apply migration
    console.log('   ⏳ Column does not exist, creating...');
    console.log('\n2️⃣ Applying migration...');
    console.log('   SQL: ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
    
    await query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
    console.log('   ✅ Migration applied');

    // Step 3: Verify
    console.log('\n3️⃣ Verifying column creation...');
    const verifyResult = await query(
      `SELECT column_name, data_type, is_nullable
       FROM information_schema.columns 
       WHERE table_name = 'clusters' 
       AND column_name = 'route_advisory'`
    );

    if (verifyResult.rows.length > 0) {
      const col = verifyResult.rows[0];
      console.log('   ✅ Column verified:');
      console.log(`      Name: ${col.column_name}`);
      console.log(`      Type: ${col.data_type}`);
      console.log(`      Nullable: ${col.is_nullable ? 'YES' : 'NO'}`);
    } else {
      throw new Error('Column verification failed');
    }

    // Step 4: List all columns
    console.log('\n4️⃣ Current clusters table schema:');
    const allCols = await query(
      `SELECT column_name, data_type 
       FROM information_schema.columns 
       WHERE table_name = 'clusters'
       ORDER BY ordinal_position`
    );

    allCols.rows.forEach((row, idx) => {
      const mark = row.column_name === 'route_advisory' ? '✨ NEW:' : '       ';
      console.log(`   ${mark} ${(idx + 1).toString().padStart(2)}. ${row.column_name.padEnd(25)} (${row.data_type})`);
    });

    console.log('\n' + '━'.repeat(50));
    console.log('✅ Migration successful!');
    console.log('\nNext steps:');
    console.log('1. Rebuild backend: npm run build');
    console.log('2. Start backend:   npm start');
    console.log('3. Test feature:    Submit report via POST /api/reports');
    console.log('');
    
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Migration failed');
    console.error(`Error: ${error.message}`);

    if (error.message.includes('already exists')) {
      console.log('\n✅ Column already exists (safe to ignore)');
      process.exit(0);
    }

    if (error.message.includes('ECONNREFUSED')) {
      console.error('\nConnection refused - check:');
      console.error('- DATABASE_URL in .env');
      console.error('- PostgreSQL is running');
      console.error('- Network access to database');
    }

    process.exit(1);
  }
}

// Run migration
applyRouteAdvisoryMigration();
