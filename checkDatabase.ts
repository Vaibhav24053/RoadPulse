import 'dotenv/config';
import { Pool } from 'pg';

async function checkDatabase() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('📋 Checking clusters table schema...\n');

    // Get all columns in clusters table
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'clusters'
      ORDER BY ordinal_position
    `);

    if (result.rows.length === 0) {
      console.log('❌ clusters table not found');
      process.exit(1);
    }

    console.log('✅ clusters table columns:');
    console.log('┌─ column_name ─────────────────┬─ data_type ─┬─ nullable ─┐');
    result.rows.forEach(row => {
      const colName = row.column_name.padEnd(30);
      const dataType = row.data_type.padEnd(11);
      const nullable = row.is_nullable ? 'YES' : 'NO';
      console.log(`│ ${colName} │ ${dataType} │ ${nullable.padEnd(9)} │`);
    });
    console.log('└────────────────────────────────┴────────────┴───────────┘');

    // Check specifically for route_advisory
    const routeAdvisoryCheck = result.rows.find(r => r.column_name === 'route_advisory');
    
    console.log('\n📊 Route Advisory Column Status:');
    if (routeAdvisoryCheck) {
      console.log('✅ route_advisory column EXISTS');
      console.log(`   Type: ${routeAdvisoryCheck.data_type}`);
      console.log(`   Nullable: ${routeAdvisoryCheck.is_nullable ? 'YES' : 'NO'}`);
    } else {
      console.log('❌ route_advisory column NOT FOUND - needs migration');
    }

    process.exit(0);
  } catch (error: any) {
    console.error('❌ Database check failed:', error.message);
    process.exit(1);
  }
}

checkDatabase();
