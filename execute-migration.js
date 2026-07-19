#!/usr/bin/env node
/**
 * Direct Database Migration - Route Advisory Feature
 * Applies: ALTER TABLE clusters ADD COLUMN route_advisory TEXT;
 */

const pg = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('ERROR: DATABASE_URL environment variable not set');
  process.exit(1);
}

console.log('='.repeat(60));
console.log('Route Advisory Migration Script');
console.log('='.repeat(60));

const client = new pg.Client({
  connectionString: connectionString,
  statement_timeout: 10000,
});

async function migrate() {
  try {
    console.log('\n1. Connecting to database...');
    await client.connect();
    console.log('   ✓ Connected');

    console.log('\n2. Checking if route_advisory column exists...');
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'clusters' 
      AND column_name = 'route_advisory'
    `);

    if (checkResult.rows.length > 0) {
      console.log('   ✓ Column already exists - skipping creation');
    } else {
      console.log('   ✗ Column does not exist - creating...');
      
      console.log('\n3. Executing migration SQL...');
      console.log('   SQL: ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
      
      await client.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
      console.log('   ✓ Migration executed successfully');
    }

    console.log('\n4. Verifying column...');
    const verifyResult = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'clusters' 
      AND column_name = 'route_advisory'
    `);

    if (verifyResult.rows.length > 0) {
      const col = verifyResult.rows[0];
      console.log('   ✓ Column verified:');
      console.log(`     - Name: ${col.column_name}`);
      console.log(`     - Type: ${col.data_type}`);
      console.log(`     - Nullable: ${col.is_nullable ? 'YES' : 'NO'}`);
    } else {
      throw new Error('Column verification failed - column not found');
    }

    console.log('\n5. Listing all clusters table columns...');
    const allCols = await client.query(`
      SELECT ordinal_position, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'clusters'
      ORDER BY ordinal_position
    `);

    console.log(`   ✓ Table has ${allCols.rows.length} columns:`);
    allCols.rows.forEach(row => {
      const marker = row.column_name === 'route_advisory' ? ' ← NEW' : '';
      console.log(`     ${row.ordinal_position.toString().padStart(2)}. ${row.column_name.padEnd(25)} (${row.data_type})${marker}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('✓ MIGRATION SUCCESSFUL');
    console.log('='.repeat(60));
    console.log('\nNext steps:');
    console.log('  1. npm run build');
    console.log('  2. npm start');
    console.log('\nThe Route Advisory feature is now ready!');
    console.log('');

    await client.end();
    process.exit(0);

  } catch (error) {
    console.error('\n✗ ERROR:', error.message);
    
    if (error.message.includes('column "route_advisory" of relation "clusters" already exists')) {
      console.log('\nNote: Column already exists. This is OK - migration is safe to retry.');
      console.log('Proceeding with next steps...\n');
      await client.end();
      process.exit(0);
    }

    if (error.message.includes('ECONNREFUSED') || error.message.includes('connect ECONNREFUSED')) {
      console.error('\nERROR: Cannot connect to database. Check:');
      console.error('  - DATABASE_URL environment variable is correct');
      console.error('  - PostgreSQL server is running');
      console.error('  - Network connection to database is available');
    }

    await client.end();
    process.exit(1);
  }
}

// Set timeout
const timeout = setTimeout(() => {
  console.error('\n✗ TIMEOUT: Operation took too long');
  client.end().catch(() => {});
  process.exit(1);
}, 30000);

migrate().finally(() => clearTimeout(timeout));
