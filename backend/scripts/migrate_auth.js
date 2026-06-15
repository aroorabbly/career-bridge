require('dotenv').config();
const db = require('../src/config/db');

async function migrate() {
  const tables = ['students', 'companies'];
  
  const columns = [
    { name: 'email_verified', definition: 'BOOLEAN DEFAULT FALSE' },
    { name: 'email_verification_otp_hash', definition: 'VARCHAR(255) DEFAULT NULL' },
    { name: 'email_verification_expiry', definition: 'DATETIME DEFAULT NULL' },
    { name: 'password_reset_otp_hash', definition: 'VARCHAR(255) DEFAULT NULL' },
    { name: 'password_reset_expiry', definition: 'DATETIME DEFAULT NULL' },
    { name: 'failed_login_attempts', definition: 'INT DEFAULT 0' },
    { name: 'locked_until', definition: 'DATETIME DEFAULT NULL' }
  ];

  try {
    for (const table of tables) {
      console.log(`Checking table: ${table}`);
      
      // Get existing columns
      const [rows] = await db.query(`SHOW COLUMNS FROM ${table}`);
      const existingCols = rows.map(r => r.Field);
      
      for (const col of columns) {
        if (!existingCols.includes(col.name)) {
          console.log(`Adding ${col.name} to ${table}...`);
          await db.query(`ALTER TABLE ${table} ADD COLUMN ${col.name} ${col.definition}`);
        } else {
          console.log(`${col.name} already exists in ${table}.`);
        }
      }
      
      // Update existing users to be verified so they don't get locked out
      await db.query(`UPDATE ${table} SET email_verified = TRUE WHERE email_verified = FALSE`);
    }
    
    console.log('✅ Auth migration completed successfully.');
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    process.exit(0);
  }
}

migrate();
