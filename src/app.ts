import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from './shared/infrastructure/http/error.handler.js';
import { requestLogger } from './shared/infrastructure/http/request-logger.js';
import { systemRouter } from './shared/infrastructure/http/system.router.js';
import { usersRouter } from './modules/users/infrastructure/http/users.router.js';
import { authRouter } from './modules/auth/infrastructure/http/auth.router.js';
import { tiersRouter } from './modules/membership-tiers/infrastructure/http/membership-tiers.router.js';
import { disciplinesRouter } from './modules/disciplines/infrastructure/http/disciplines.router.js';
import { classesRouter } from './modules/classes/infrastructure/http/classes.router.js';
import { sessionsRouter } from './modules/sessions/infrastructure/http/sessions.router.js';
import { enrollmentsRouter } from './modules/enrollments/infrastructure/http/enrollments.router.js';
import { cheiarRouter } from './modules/sessions/infrastructure/http/cheiar.router.js';
import { swaggerDocument } from './config/swagger.js';
// import { disciplinesRouter } from './modules/disciplines/infrastructure/http/disciplines.router.js';

export const createApp = (): express.Application => {
  const app = express();

  // ── Global middleware ──────────────────────
  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  // ── Swagger docs ──────────────────────────
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'BG Dojo API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
  }));

  // ── Routes ─────────────────────────────────
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', usersRouter);
  app.use('/api/v1/tiers', tiersRouter);
  app.use('/api/v1/disciplines', disciplinesRouter);
  app.use('/api/v1/classes', classesRouter);
  app.use('/api/v1/sessions', sessionsRouter);
  app.use('/api/v1/enrollments', enrollmentsRouter);
  app.use('/api/v1/cheiar', cheiarRouter);
  // app.use('/api/v1/events', eventsRouter);

  // ── System routes (health, readiness, etc.) ──
  app.use('/api/v1', systemRouter);

  // ── Error handler (must be last) ──────────
  app.use(errorHandler);

  return app;
};
