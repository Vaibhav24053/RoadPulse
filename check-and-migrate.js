#!/usr/bin/env node
const pg = require('pg');
require('dotenv').config();

async function checkSchema() {
  const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    statement_timeout: 5000,
    query_timeout: 5000,
  });

  try {
    console.log('Attempting database connection...');
    const connectionAttempt = client.connect();
    
    // Set a timeout for connection
    const connectTimeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout')), 3000)
    );
    
    await Promise.race([connectionAttempt, connectTimeout]);
    console.log('✓ Connected to database');
    
    // Check for route_advisory column
    console.log('Checking clusters table schema...');
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name='clusters' 
      ORDER BY ordinal_position
    `);
    
    console.log('\nClusters table columns:');
    result.rows.forEach(row => {
      const isNew = row.column_name === 'route_advisory' ? ' ← NEW' : '';
      console.log(`  - ${row.column_name} (${row.data_type})${isNew}`);
    });
    
    // Check if route_advisory exists
    const hasColumn = result.rows.some(r => r.column_name === 'route_advisory');
    if (hasColumn) {
      console.log('\n✓ route_advisory column already exists');
    } else {
      console.log('\n✗ route_advisory column NOT FOUND - needs migration');
      console.log('\nApplying migration...');
      await client.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
      console.log('✓ Migration applied!');
      
      // Verify
      const verify = await client.query(`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name='clusters' AND column_name='route_advisory'
      `);
      if (verify.rows.length > 0) {
        console.log('✓ Column verified after migration');
      }
    }
    
    await client.end();
    console.log('\n✓ Complete');
  } catch (err) {
    console.error('\n✗ Error:', err.message);
    try {
      await client.end();
    } catch (e) {}
    process.exit(1);
  }
}

checkSchema();
