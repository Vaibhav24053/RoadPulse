import 'dotenv/config';
import { query } from './database';

async function applyMigration() {
  console.log('🔄 Applying route_advisory migration...');
  
  try {
    // Check if column already exists
    const checkResult = await query(
      `SELECT column_name FROM information_schema.columns 
       WHERE table_name='clusters' AND column_name='route_advisory'`
    );

    if (checkResult.rows.length > 0) {
      console.log('✅ Column route_advisory already exists on clusters table');
      return;
    }

    // Apply migration
    console.log('📝 Adding route_advisory TEXT column to clusters table...');
    await query('ALTER TABLE clusters ADD COLUMN route_advisory TEXT');
    
    console.log('✅ Migration applied successfully!');
    console.log('✅ route_advisory column created on clusters table');
    
    // Verify
    const verifyResult = await query(
      `SELECT column_name, data_type, is_nullable 
       FROM information_schema.columns 
       WHERE table_name='clusters' AND column_name='route_advisory'`
    );
    
    if (verifyResult.rows.length > 0) {
      const col = verifyResult.rows[0];
      console.log(`\nVerification:
  Column Name: ${col.column_name}
  Data Type: ${col.data_type}
  Nullable: ${col.is_nullable}`);
    }
    
    console.log('\n✅ All done! Route advisory feature is ready to use.');
    process.exit(0);
  } catch (error: any) {
    if (error.message && error.message.includes('already exists')) {
      console.log('✅ Column already exists - continuing');
      process.exit(0);
    }
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

applyMigration();
