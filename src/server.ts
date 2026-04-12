import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './shared/infrastructure/database/db.client.js';
import { runMigrations } from './shared/infrastructure/database/migrator.js';

const start = async (): Promise<void> => {
  // Verify DB connection
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed', error);
    process.exit(1);
  }

  // Run pending migrations
  console.log('🔄 Running migrations...');
  await runMigrations();
  console.log('✅ Migrations complete');

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT} (${env.NODE_ENV})`);
  });

  // Graceful shutdown
  const shutdown = async (): Promise<void> => {
    console.log('\n🔄 Shutting down gracefully...');
    server.close();
    await pool.end();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

start();
