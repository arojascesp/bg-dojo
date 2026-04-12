import { IEnrollmentRepository } from '../domain/enrollment.repository.js';
import { ISessionRepository } from '../../sessions/domain/session.repository.js';
import { IUserRepository } from '../../users/domain/user.repository.js';
import { IClassRepository } from '../../classes/domain/class.repository.js';
import { IMembershipTierRepository } from '../../membership-tiers/domain/membership-tier.repository.js';
import { EnrollUserUseCase } from './use-cases/enroll-user.usecase.js';
import { CancelEnrollmentUseCase } from './use-cases/cancel-enrollment.usecase.js';
import { EnrollUserDto, EnrollmentResponseDto } from './enrollments.dto.js';
import { Result } from '../../../shared/domain/result.js';

export class EnrollmentsService {
  private readonly enrollUC: EnrollUserUseCase;
  private readonly cancelUC: CancelEnrollmentUseCase;

  constructor(
    enrollmentRepo: IEnrollmentRepository,
    sessionRepo: ISessionRepository,
    userRepo: IUserRepository,
    classRepo: IClassRepository,
    tierRepo: IMembershipTierRepository,
  ) {
    this.enrollUC = new EnrollUserUseCase(
      enrollmentRepo,
      sessionRepo,
      userRepo,
      classRepo,
      tierRepo,
    );
    this.cancelUC = new CancelEnrollmentUseCase(
      enrollmentRepo,
      sessionRepo,
      userRepo,
      classRepo,
    );
  }

  enroll(dto: EnrollUserDto): Promise<Result<EnrollmentResponseDto, Error>> {
    return this.enrollUC.execute(dto);
  }

  cancel(userId: string, enrollmentId: string): Promise<Result<void, Error>> {
    return this.cancelUC.execute(userId, enrollmentId);
  }
}
