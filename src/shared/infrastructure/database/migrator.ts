import { pool } from './db.client.js';
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = join(__dirname, 'migrations');

/**
 * Ensures the migrations tracking table exists, then runs
 * any .sql files from the migrations/ folder that haven't
 * been executed yet. Each file runs inside its own connection
 * and is recorded so it won't run again.
 */
export async function runMigrations(): Promise<void> {
  // 1. Create tracking table if missing
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      filename   VARCHAR(255) NOT NULL UNIQUE,
      applied_at DATETIME NOT NULL DEFAULT NOW()
    )
  `);

  // 2. Get already-applied migrations
  const [rows] = await pool.execute<import('mysql2/promise').RowDataPacket[]>(
    'SELECT filename FROM _migrations ORDER BY id',
  );
  const applied = new Set(rows.map((r) => r.filename as string));

  // 3. Read migration files sorted alphabetically
  let files: string[];
  try {
    files = readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith('.sql'))
      .sort();
  } catch {
    console.log('⚠️  No migrations directory found — skipping');
    return;
  }

  // 4. Run pending migrations
  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf-8');
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const statement of statements) {
        await connection.execute(statement);
      }
      await connection.execute(
        'INSERT INTO _migrations (filename) VALUES (?)',
        [file],
      );
      await connection.commit();
      console.log(`  ✅ Migration applied: ${file}`);
    } catch (error) {
      await connection.rollback();
      console.error(`  ❌ Migration failed: ${file}`, error);
      throw error;
    } finally {
      connection.release();
    }
  }
}
