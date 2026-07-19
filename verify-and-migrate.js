#!/usr/bin/env node
/**
 * Minimal test to verify DATABASE_URL is set and valid
 */
require('dotenv').config();

const dbUrl = process.env.DATABASE_URL;
console.log('DATABASE_URL check:');
if (dbUrl) {
  // Hide password for security
  const masked = dbUrl.replace(/:[^:]*@/, ':****@');
  console.log('✓ DATABASE_URL is set');
  console.log(`  ${masked}`);
  
  // Parse connection string
  try {
    const url = new URL(dbUrl);
    console.log('\nParsed connection:');
    console.log(`  Host: ${url.hostname}`);
    console.log(`  Database: ${url.pathname?.slice(1)}`);
    console.log(`  User: ${url.username}`);
    console.log('✓ Valid connection string format');
  } catch (e) {
    console.log('✗ Invalid connection string format:', e.message);
  }
} else {
  console.log('✗ DATABASE_URL is NOT set in .env');
  process.exit(1);
}

// Now try pg connection
console.log('\nAttempting PostgreSQL connection...');
const pg = require('pg');
const client = new pg.Client({
  connectionString: dbUrl,
  connect_timeout: 3000,
});

client.on('error', (err) => {
  console.log('✗ Connection error:', err.message);
});

client.connect((err) => {
  if (err) {
    console.log('✗ Failed to connect:', err.message);
    process.exit(1);
  } else {
    console.log('✓ Connected to PostgreSQL');
    
    // Query clusters table schema
    client.query(
      `SELECT column_name, data_type FROM information_schema.columns WHERE table_name='clusters' ORDER BY ordinal_position`,
      (err, res) => {
        if (err) {
          console.log('✗ Query error:', err.message);
        } else {
          console.log('\nClusters table has', res.rows.length, 'columns:');
          res.rows.forEach(row => {
            console.log(`  - ${row.column_name}`);
          });
          
          const hasRoute = res.rows.some(r => r.column_name === 'route_advisory');
          if (hasRoute) {
            console.log('\n✓ route_advisory column EXISTS');
          } else {
            console.log('\n✗ route_advisory column NOT FOUND');
            console.log('Attempting to add column...');
            
            client.query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT', (err, res) => {
              if (err) {
                if (err.message.includes('already exists')) {
                  console.log('✓ Column already exists');
                } else {
                  console.log('✗ Error adding column:', err.message);
                }
              } else {
                console.log('✓ Column added successfully');
              }
              
              client.end();
              process.exit(0);
            });
          }
        }
        
        if (hasRoute) {
          client.end();
          process.exit(0);
        }
      }
    );
  }
});

// Timeout after 10 seconds
setTimeout(() => {
  console.log('\n✗ Operation timed out');
  process.exit(1);
}, 10000);
