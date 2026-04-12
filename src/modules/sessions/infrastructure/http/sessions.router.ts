import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { SessionRepositoryImpl } from '../persistence/session.repository.impl.js';
import { ClassRepositoryImpl } from '../../../classes/infrastructure/persistence/class.repository.impl.js';
import { SessionGeneratorService } from '../../application/session-generator.service.js';
import { SessionsController } from './sessions.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { authorize } from '../../../../shared/infrastructure/auth/roles.guard.js';
import { generateSessionsSchema, listSessionsQuerySchema } from './sessions.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const sessionRepo = new SessionRepositoryImpl(pool);
const classRepo   = new ClassRepositoryImpl(pool);

const generator = new SessionGeneratorService(sessionRepo, classRepo);
const ctrl      = new SessionsController(generator, sessionRepo);

// ── Routes ────────────────────────────────────────────────
router.get('/', authenticate, validate(listSessionsQuerySchema), ctrl.findAll);
router.post('/generate', authenticate, authorize('ADMIN'), validate(generateSessionsSchema), ctrl.generate);

export { router as sessionsRouter };
