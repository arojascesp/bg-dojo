import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { UserRepositoryImpl } from '../../../users/infrastructure/persistence/user.repository.impl.js';
import { LoginUseCase } from '../../application/use-cases/login.usecase.js';
import { AuthController } from './auth.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { loginSchema } from './auth.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const userRepo = new UserRepositoryImpl(pool);
const loginUC  = new LoginUseCase(userRepo);
const ctrl     = new AuthController(loginUC);

// ── Routes ────────────────────────────────────────────────
router.post('/login', validate(loginSchema), ctrl.login);

export { router as authRouter };
