import { Enrollment } from './enrollment.entity.js';

export interface IEnrollmentRepository {
  findById(id: string): Promise<Enrollment | null>;
  findAllBySession(sessionId: string): Promise<Enrollment[]>;
  findByUserAndSession(userId: string, sessionId: string): Promise<Enrollment | null>;
  save(enrollment: Enrollment): Promise<void>;
  update(enrollment: Enrollment): Promise<void>;
}
