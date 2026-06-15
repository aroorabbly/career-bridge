require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

async function hashPasswords() {
  const tables = ['admins', 'students', 'companies'];
  
  try {
    for (const table of tables) {
      console.log(`Checking table: ${table}`);
      // Find rows where password doesn't look like a bcrypt hash ($2a$ or $2b$)
      const [rows] = await db.query(`SELECT id, password FROM ${table} WHERE password NOT LIKE '$2a$%' AND password NOT LIKE '$2b$%' AND password NOT LIKE '$2y$%'`);
      
      console.log(`Found ${rows.length} plaintext passwords in ${table}.`);
      
      for (const row of rows) {
        const hashed = await bcrypt.hash(row.password, 12);
        await db.query(`UPDATE ${table} SET password = ? WHERE id = ?`, [hashed, row.id]);
        console.log(`Updated password for id ${row.id} in ${table}`);
      }
    }
    console.log('All plaintext passwords have been hashed successfully.');
  } catch (error) {
    console.error('Error hashing passwords:', error);
  } finally {
    process.exit(0);
  }
}

hashPasswords();
