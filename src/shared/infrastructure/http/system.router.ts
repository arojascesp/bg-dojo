import { Router } from 'express';
import { pool } from '../database/db.client.js';

const systemRouter = Router();

systemRouter.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error', message: 'Database unreachable' });
  }
});

export { systemRouter };