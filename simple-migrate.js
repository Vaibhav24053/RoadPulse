#!/usr/bin/env node
const pg = require('pg');
require('dotenv').config();

const db = process.env.DATABASE_URL;
if (!db) { console.error('DATABASE_URL not set'); process.exit(1); }

const client = new pg.Client({ connectionString: db });
client.connect((err) => {
  if (err) {
    console.error('Connection failed:', err.message);
    process.exit(1);
  }
  
  console.log('✓ Connected to database');
  console.log('\nExecuting: ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
  
  client.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT', (err) => {
    if (err && !err.message.includes('already exists')) {
      console.error('✗ Error:', err.message);
      client.end();
      process.exit(1);
    }
    
    console.log('✓ Column added (or already exists)');
    
    client.query(
      'SELECT column_name, data_type FROM information_schema.columns WHERE table_name="clusters" AND column_name="route_advisory"',
      (err, res) => {
        if (res && res.rows.length > 0) {
          console.log(`✓ Verified: route_advisory (${res.rows[0].data_type})`);
        }
        client.end();
        process.exit(0);
      }
    );
  });
});

setTimeout(() => {
  console.error('✗ Timeout');
  process.exit(1);
}, 15000);
