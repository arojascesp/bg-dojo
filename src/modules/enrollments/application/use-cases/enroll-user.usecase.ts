import { IEnrollmentRepository } from '../../domain/enrollment.repository.js';
import { ISessionRepository } from '../../../sessions/domain/session.repository.js';
import { IUserRepository } from '../../../users/domain/user.repository.js';
import { IClassRepository } from '../../../classes/domain/class.repository.js';
import { IMembershipTierRepository } from '../../../membership-tiers/domain/membership-tier.repository.js';
import { Enrollment } from '../../domain/enrollment.entity.js';
import { EnrollUserDto, EnrollmentResponseDto } from '../enrollments.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class EnrollUserUseCase {
  constructor(
    private readonly enrollmentRepo: IEnrollmentRepository,
    private readonly sessionRepo: ISessionRepository,
    private readonly userRepo: IUserRepository,
    private readonly classRepo: IClassRepository,
    private readonly tierRepo: IMembershipTierRepository,
  ) {}

  async execute(dto: EnrollUserDto): Promise<Result<EnrollmentResponseDto, Error>> {
    // 1. Validate Session
    const session = await this.sessionRepo.findById(dto.sessionId);
    if (!session) return Err(new Error('Session not found'));

    // 2. Validate Class & Capacity
    const classEntity = await this.classRepo.findById(session.classId);
    if (!classEntity) return Err(new Error('Class template not found'));

    if (session.currentCapacity >= classEntity.capacity) {
      return Err(new Error('Session is full'));
    }

    // 3. Validate User Membership Tier
    const user = await this.userRepo.findById(dto.userId);
    if (!user) return Err(new Error('User not found'));

    if (classEntity.minMembershipTierId) {
      const classTier = await this.tierRepo.findById(classEntity.minMembershipTierId);
      const userTier = user.membershipTierId ? await this.tierRepo.findById(user.membershipTierId) : null;

      if (!userTier || userTier.level < (classTier?.level ?? 0)) {
        return Err(new Error('Your membership tier is too low for this class'));
      }
    }

    // 3.5 Validate Tokens
    if (!user.hasValidTokens()) {
      return Err(new Error('Insufficient or expired tokens'));
    }

    // 4. Check Duplicate Enrollment
    const existing = await this.enrollmentRepo.findByUserAndSession(dto.userId, dto.sessionId);
    if (existing && existing.status !== 'CANCELLED') return Err(new Error('User already enrolled in this session'));

    // 5. Consume Token
    user.consumeToken();

    // 6. Create Enrollment, Update Capacity, and Update User
    const enrollment = Enrollment.create({
      userId: dto.userId,
      sessionId: dto.sessionId,
    });

    await this.enrollmentRepo.save(enrollment);
    await this.userRepo.update(user); // Save new token balance
    
    // Update session capacity atomically (handled by repo impl)
    session.incrementCapacity();
    await this.sessionRepo.update(session);

    return Ok({
      id: enrollment.id,
      userId: enrollment.userId,
      sessionId: enrollment.sessionId,
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt.toISOString(),
    });
  }
}
