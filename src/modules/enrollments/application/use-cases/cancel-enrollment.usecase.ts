import { IEnrollmentRepository } from '../../domain/enrollment.repository.js';
import { ISessionRepository } from '../../../sessions/domain/session.repository.js';
import { IUserRepository } from '../../../users/domain/user.repository.js';
import { IClassRepository } from '../../../classes/domain/class.repository.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class CancelEnrollmentUseCase {
  constructor(
    private readonly enrollmentRepo: IEnrollmentRepository,
    private readonly sessionRepo: ISessionRepository,
    private readonly userRepo: IUserRepository,
    private readonly classRepo: IClassRepository,
  ) {}

  async execute(userId: string, enrollmentId: string): Promise<Result<void, Error>> {
    // 1. Validate Enrollment
    const enrollment = await this.enrollmentRepo.findById(enrollmentId);
    if (!enrollment) return Err(new Error('Enrollment not found'));
    if (enrollment.userId !== userId) return Err(new Error('Unauthorized'));
    if (enrollment.status === 'CANCELLED') return Err(new Error('Already cancelled'));

    // 2. Validate Session and Class
    const session = await this.sessionRepo.findById(enrollment.sessionId);
    if (!session) return Err(new Error('Session not found'));

    const classEntity = await this.classRepo.findById(session.classId);
    if (!classEntity) return Err(new Error('Class template not found'));

    // 3. Refund Logic
    const now = new Date();
    const diffMs = session.startTime.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    
    let isRefunded = false;

    if (diffHours >= classEntity.refundWindowHours) {
      const user = await this.userRepo.findById(userId);
      if (user && !user.hasUnlimitedTokens) {
        user.refundToken();
        await this.userRepo.update(user);
        isRefunded = true;
      }
    }

    // 4. Update Enrollment and Session
    enrollment.cancel(isRefunded);
    await this.enrollmentRepo.update(enrollment);

    // No need to decrement. Actually wait... 
    // We should decrement the current capacity!
    session.decrementCapacity();
    await this.sessionRepo.update(session);

    return Ok(undefined);
  }
}
