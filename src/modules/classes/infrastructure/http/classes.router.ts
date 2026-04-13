import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { ClassRepositoryImpl } from '../persistence/class.repository.impl.js';
import { DisciplineRepositoryImpl } from '../../../disciplines/infrastructure/persistence/discipline.repository.impl.js';
import { UserRepositoryImpl } from '../../../users/infrastructure/persistence/user.repository.impl.js';
import { ClassesService } from '../../application/classes.service.js';
import { ClassesController } from './classes.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { authorize } from '../../../../shared/infrastructure/auth/roles.guard.js';
import { createClassSchema, updateClassSchema, listClassesQuerySchema } from './classes.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const classRepo      = new ClassRepositoryImpl(pool);
const disciplineRepo = new DisciplineRepositoryImpl(pool);
const userRepo       = new UserRepositoryImpl(pool);

const service = new ClassesService(classRepo, disciplineRepo, userRepo);
const ctrl    = new ClassesController(service);

// ── Routes ────────────────────────────────────────────────
router.get('/',    authenticate, validate(listClassesQuerySchema), ctrl.findAll);
router.post('/',   authenticate, authorize('ADMIN'), validate(createClassSchema), ctrl.create);
router.patch('/:id', authenticate, authorize('ADMIN'), validate(updateClassSchema), ctrl.update);

export { router as classesRouter };
