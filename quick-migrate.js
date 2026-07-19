#!/usr/bin/env node
const pg = require('pg');
require('dotenv').config();

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
});

async function migrate() {
  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Connected!');
    
    console.log('Applying migration: ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
    await client.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
    console.log('Migration applied!');
    
    console.log('Verifying...');
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name='clusters' AND column_name='route_advisory'
    `);
    
    if (result.rows.length > 0) {
      console.log('✓ Column verified: route_advisory (' + result.rows[0].data_type + ')');
    } else {
      console.log('✗ Column not found');
    }
    
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    if (err.message.includes('already exists')) {
      console.log('Column already exists - this is OK');
      await client.end();
      process.exit(0);
    }
    await client.end();
    process.exit(1);
  }
}

migrate();
