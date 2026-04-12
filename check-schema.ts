import { pool } from './src/shared/infrastructure/database/db.client.js';

async function checkSchema() {
  try {
    const [rows]: any = await pool.execute('DESCRIBE recurrence_rules');
    console.log('--- recurrence_rules Schema ---');
    console.table(rows);
    process.exit(0);
  } catch (error) {
    console.error('Error checking schema:', error);
    process.exit(1);
  }
}

checkSchema();
