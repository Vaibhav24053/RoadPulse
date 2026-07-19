#!/usr/bin/env node
/**
 * VERIFY ROUTE ADVISORY MIGRATION
 * Checks if the route_advisory column exists in clusters table
 */

const pg = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ ERROR: DATABASE_URL not set');
  process.exit(1);
}

async function verify() {
  const client = new pg.Client({ connectionString, ssl: true });

  try {
    console.log('🔍 Verifying Route Advisory Migration...\n');
    await client.connect();
    console.log('✅ Connected to database\n');

    // Check if column exists
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'clusters' 
      AND column_name = 'route_advisory'
    `);

    if (result.rows.length > 0) {
      console.log('✅ route_advisory COLUMN FOUND:\n');
      const col = result.rows[0];
      console.log(`   Column Name: ${col.column_name}`);
      console.log(`   Data Type: ${col.data_type}`);
      console.log(`   Nullable: ${col.is_nullable ? 'YES' : 'NO'}\n`);
      
      // Show full schema
      console.log('📋 Full clusters table schema:\n');
      const schema = await client.query(`
        SELECT ordinal_position, column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'clusters'
        ORDER BY ordinal_position
      `);
      
      schema.rows.forEach(r => {
        const mark = r.column_name === 'route_advisory' ? ' ✨' : '';
        console.log(`   ${r.ordinal_position.toString().padStart(2)}. ${r.column_name.padEnd(25)} ${r.data_type}${mark}`);
      });
      
      console.log('\n✅ MIGRATION VERIFIED - Feature is ready!\n');
      process.exit(0);
    } else {
      console.log('❌ route_advisory COLUMN NOT FOUND\n');
      console.log('Migration has not been applied yet.\n');
      console.log('Run: npm run migrate\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Verification error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verify();
