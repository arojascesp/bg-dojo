import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { EnrollmentRepositoryImpl } from '../persistence/enrollment.repository.impl.js';
import { SessionRepositoryImpl } from '../../../sessions/infrastructure/persistence/session.repository.impl.js';
import { UserRepositoryImpl } from '../../../users/infrastructure/persistence/user.repository.impl.js';
import { ClassRepositoryImpl } from '../../../classes/infrastructure/persistence/class.repository.impl.js';
import { MembershipTierRepositoryImpl } from '../../../membership-tiers/infrastructure/persistence/membership-tier.repository.impl.js';
import { EnrollmentsService } from '../../application/enrollments.service.js';
import { EnrollmentsController } from './enrollments.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { enrollUserSchema } from './enrollments.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const enrollRepo    = new EnrollmentRepositoryImpl(pool);
const sessionRepo   = new SessionRepositoryImpl(pool);
const userRepo      = new UserRepositoryImpl(pool);
const classRepo     = new ClassRepositoryImpl(pool);
const tierRepo      = new MembershipTierRepositoryImpl(pool);

const service = new EnrollmentsService(enrollRepo, sessionRepo, userRepo, classRepo, tierRepo);
const ctrl    = new EnrollmentsController(service);

// ── Routes ────────────────────────────────────────────────
router.post('/', authenticate, validate(enrollUserSchema), ctrl.enroll);
router.delete('/:id', authenticate, ctrl.cancel);

export { router as enrollmentsRouter };
