const { Pool } = require('pg');
require('dotenv').config();

async function applyMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🔄 Applying route_advisory migration...');
    
    // Check if column exists
    const checkResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='clusters' AND column_name='route_advisory'
    `);

    if (checkResult.rows.length > 0) {
      console.log('✅ Column route_advisory already exists');
      process.exit(0);
    }

    // Apply migration
    console.log('📝 Adding route_advisory TEXT column...');
    await pool.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
    console.log('✅ Migration applied successfully!');

    // Verify
    const verifyResult = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name='clusters' AND column_name='route_advisory'
    `);

    if (verifyResult.rows.length > 0) {
      const col = verifyResult.rows[0];
      console.log(`✅ Verified: ${col.column_name} (${col.data_type})`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

applyMigration();
