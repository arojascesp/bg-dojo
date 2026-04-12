import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { UserRepositoryImpl } from '../persistence/user.repository.impl.js';
import { UsersService } from '../../application/users.service.js';
import { UsersController } from './users.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { authorize } from '../../../../shared/infrastructure/auth/roles.guard.js';
import { createUserSchema, getUserByEmailSchema, listUsersQuerySchema } from './users.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const userRepo = new UserRepositoryImpl(pool);
const service  = new UsersService(userRepo);
const ctrl     = new UsersController(service);

// ── Routes ────────────────────────────────────────────────
router.get('/', authenticate, authorize('ADMIN'), validate(listUsersQuerySchema), ctrl.findAll);
router.post('/', validate(createUserSchema), ctrl.create);
router.get('/email/:email', validate(getUserByEmailSchema), ctrl.findByEmail);

export { router as usersRouter };
