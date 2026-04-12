import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { DisciplineRepositoryImpl } from '../persistence/discipline.repository.impl.js';
import { DisciplinesService } from '../../application/disciplines.service.js';
import { DisciplinesController } from './disciplines.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { authorize } from '../../../../shared/infrastructure/auth/roles.guard.js';
import { createDisciplineSchema, updateDisciplineSchema } from './disciplines.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const repo = new DisciplineRepositoryImpl(pool);
const service = new DisciplinesService(repo);
const ctrl = new DisciplinesController(service);

// ── Routes ────────────────────────────────────────────────
router.get('/', ctrl.findAll);
router.post('/', authenticate, authorize('ADMIN'), validate(createDisciplineSchema), ctrl.create);
router.patch('/:id', authenticate, authorize('ADMIN'), validate(updateDisciplineSchema), ctrl.update);
router.delete('/:id', authenticate, authorize('ADMIN'), ctrl.delete);

export { router as disciplinesRouter };
