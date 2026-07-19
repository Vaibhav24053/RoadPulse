#!/usr/bin/env node

/**
 * Direct migration runner for route_advisory column
 * This script applies the migration and verifies the column was created
 */

import 'dotenv/config';
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

async function runMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  let client;
  try {
    client = await pool.connect();
    console.log('✅ Connected to database\n');

    // Step 1: Check if column already exists
    console.log('📋 Step 1: Checking if route_advisory column exists...');
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'clusters' AND column_name = 'route_advisory'
    `);

    if (checkResult.rows.length > 0) {
      console.log('✅ Column route_advisory already exists!\n');
    } else {
      console.log('❌ Column does not exist yet, applying migration...\n');

      // Step 2: Read the migration file
      console.log('📋 Step 2: Reading migration file...');
      const migrationFile = path.join(process.cwd(), '003_add_route_advisory.sql');
      const migrationSQL = fs.readFileSync(migrationFile, 'utf-8');
      console.log('✅ Migration file read\n');

      // Step 3: Apply the migration
      console.log('📋 Step 3: Applying migration...');
      console.log('   Executing: ALTER TABLE clusters ADD COLUMN route_advisory TEXT\n');
      await client.query(migrationSQL);
      console.log('✅ Migration applied successfully!\n');
    }

    // Step 4: Verify the column was created
    console.log('📋 Step 4: Verifying column creation...');
    const verifyResult = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'clusters' AND column_name = 'route_advisory'
    `);

    if (verifyResult.rows.length > 0) {
      const col = verifyResult.rows[0];
      console.log('✅ Column verified!\n');
      console.log('   Column Details:');
      console.log(`   - Name: ${col.column_name}`);
      console.log(`   - Type: ${col.data_type}`);
      console.log(`   - Nullable: ${col.is_nullable ? 'YES' : 'NO'}\n`);
    } else {
      throw new Error('Column verification failed - column not found after migration');
    }

    // Step 5: Show all columns in clusters table
    console.log('📋 Step 5: Listing all clusters table columns:');
    const allColumns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'clusters'
      ORDER BY ordinal_position
    `);

    console.log('\n┌─ clusters table columns ─────────────────────┐');
    allColumns.rows.forEach((row, idx) => {
      const mark = row.column_name === 'route_advisory' ? '✨' : '  ';
      console.log(`${mark} ${idx + 1}. ${row.column_name.padEnd(25)} (${row.data_type})`);
    });
    console.log('└───────────────────────────────────────────────┘\n');

    console.log('✅ MIGRATION COMPLETE');
    console.log('✅ route_advisory column successfully added to clusters table');
    console.log('✅ Backend setup complete - ready for deployment\n');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Migration failed:');
    console.error(`   Error: ${error.message}\n`);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('   Cannot connect to database. Check:');
      console.error('   1. DATABASE_URL in .env file');
      console.error('   2. PostgreSQL is running');
      console.error('   3. Network connection to database\n');
    }
    
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Run the migration
runMigration();
