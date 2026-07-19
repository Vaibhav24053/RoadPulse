#!/usr/bin/env node
/**
 * ROUTE ADVISORY MIGRATION - FINAL EXECUTION
 * Applies ALTER TABLE clusters ADD COLUMN route_advisory TEXT;
 * Verifies column creation
 * Returns confirmation
 */

const pg = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ ERROR: DATABASE_URL is not set in environment');
  process.exit(1);
}

async function executeMigration() {
  const client = new pg.Client({
    connectionString,
    ssl: true,
  });

  try {
    // Connect
    console.log('🔗 Connecting to PostgreSQL database...');
    await client.connect();
    console.log('✅ Connected\n');

    // Check column existence
    console.log('🔍 Checking if route_advisory column exists...');
    const checkQuery = `
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'clusters' 
      AND column_name = 'route_advisory'
    `;
    
    const checkResult = await client.query(checkQuery);
    
    if (checkResult.rows.length > 0) {
      console.log('✅ Column already exists - skipping creation\n');
      console.log('Column details:');
      console.log(`  - Name: ${checkResult.rows[0].column_name}`);
      console.log(`  - Type: ${checkResult.rows[0].data_type}\n`);
    } else {
      console.log('➕ Column does not exist - creating...\n');
      
      // Execute migration
      console.log('⚙️  Executing: ALTER TABLE clusters ADD COLUMN route_advisory TEXT;');
      await client.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
      console.log('✅ Column created successfully\n');
      
      // Verify
      console.log('🔍 Verifying column creation...');
      const verifyResult = await client.query(checkQuery);
      if (verifyResult.rows.length > 0) {
        console.log('✅ Verification successful\n');
        console.log('Column details:');
        console.log(`  - Name: ${verifyResult.rows[0].column_name}`);
        console.log(`  - Type: ${verifyResult.rows[0].data_type}\n`);
      } else {
        throw new Error('Column verification failed');
      }
    }

    // List all columns in clusters table
    console.log('📋 Current clusters table schema:');
    const schemaQuery = `
      SELECT ordinal_position, column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'clusters'
      ORDER BY ordinal_position
    `;
    
    const schemaResult = await client.query(schemaQuery);
    console.log(`\nTable has ${schemaResult.rows.length} columns:\n`);
    
    schemaResult.rows.forEach(col => {
      const isNew = col.column_name === 'route_advisory' ? ' ← ✨ NEW' : '';
      const nullable = col.is_nullable ? 'NULL' : 'NOT NULL';
      console.log(`  ${col.ordinal_position.toString().padStart(2)}. ${col.column_name.padEnd(25)} ${col.data_type.padEnd(15)} ${nullable}${isNew}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('✅ MIGRATION SUCCESSFUL');
    console.log('='.repeat(60));
    console.log('\n✨ Route Advisory feature database setup is COMPLETE!\n');
    console.log('Next steps:');
    console.log('  1. npm run build');
    console.log('  2. npm start');
    console.log('\nThe Route Advisory feature is now fully operational!\n');

    await client.end();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ ERROR during migration:');
    console.error(`   ${error.message}\n`);

    // Handle specific errors
    if (error.message.includes('already exists')) {
      console.log('📝 Note: Column already exists (safe to retry)\n');
      console.log('✅ Migration is idempotent - no action needed\n');
      await client.end();
      process.exit(0);
    }

    if (error.message.includes('ECONNREFUSED') || error.message.includes('connect ECONNREFUSED')) {
      console.error('Connection refused. Check:');
      console.error('  - DATABASE_URL is correct');
      console.error('  - PostgreSQL server is running');
      console.error('  - Network connection available\n');
    }

    if (error.code === 'ENOTFOUND') {
      console.error('Host not found. Check DATABASE_URL\n');
    }

    await client.end();
    process.exit(1);
  }
}

// Execute with timeout
const timeoutId = setTimeout(() => {
  console.error('\n⏱️  TIMEOUT: Migration execution took too long (>30 seconds)');
  process.exit(1);
}, 30000);

executeMigration().finally(() => clearTimeout(timeoutId));
