import { Router } from 'express';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';
import { MembershipTierRepositoryImpl } from '../persistence/membership-tier.repository.impl.js';
import { MembershipTiersService } from '../../application/membership-tiers.service.js';
import { MembershipTiersController } from './membership-tiers.controller.js';
import { validate } from '../../../../shared/infrastructure/http/validate.middleware.js';
import { authenticate } from '../../../../shared/infrastructure/auth/jwt.middleware.js';
import { authorize } from '../../../../shared/infrastructure/auth/roles.guard.js';
import { createMembershipTierSchema, updateMembershipTierSchema } from './membership-tiers.schema.js';

const router = Router();

// ── DI wiring ─────────────────────────────────────────────
const tierRepo = new MembershipTierRepositoryImpl(pool);
const service  = new MembershipTiersService(tierRepo);
const ctrl     = new MembershipTiersController(service);

// ── Routes ────────────────────────────────────────────────
router.get('/', ctrl.findAll);
router.post('/', authenticate, authorize('ADMIN'), validate(createMembershipTierSchema), ctrl.create);
router.patch('/:id', authenticate, authorize('ADMIN'), validate(updateMembershipTierSchema), ctrl.update);
router.delete('/:id', authenticate, authorize('ADMIN'), ctrl.delete);

export { router as tiersRouter };
