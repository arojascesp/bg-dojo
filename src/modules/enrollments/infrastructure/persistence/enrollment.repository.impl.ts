import { Pool, ResultSetHeader } from 'mysql2/promise';
import { IEnrollmentRepository } from '../../domain/enrollment.repository.js';
import { Enrollment } from '../../domain/enrollment.entity.js';
import { EnrollmentMapper, EnrollmentRow } from './enrollment.mapper.js';

export class EnrollmentRepositoryImpl implements IEnrollmentRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<Enrollment | null> {
    const [rows] = await this.pool.execute<EnrollmentRow[]>(
      'SELECT * FROM enrollments WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? EnrollmentMapper.toDomain(rows[0]) : null;
  }

  async findAllBySession(sessionId: string): Promise<Enrollment[]> {
    const [rows] = await this.pool.execute<EnrollmentRow[]>(
      'SELECT * FROM enrollments WHERE session_id = ?',
      [sessionId],
    );
    return rows.map(EnrollmentMapper.toDomain);
  }

  async findByUserAndSession(userId: string, sessionId: string): Promise<Enrollment | null> {
    const [rows] = await this.pool.execute<EnrollmentRow[]>(
      'SELECT * FROM enrollments WHERE user_id = ? AND session_id = ?',
      [userId, sessionId],
    );
    return rows.length > 0 ? EnrollmentMapper.toDomain(rows[0]) : null;
  }

  async save(enrollment: Enrollment): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `INSERT INTO enrollments (id, user_id, session_id, status, enrolled_at, token_refunded, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        enrollment.id,
        enrollment.userId,
        enrollment.sessionId,
        enrollment.status,
        enrollment.enrolledAt,
        enrollment.tokenRefunded,
        new Date(), // updated_at
      ],
    );
  }

  async update(enrollment: Enrollment): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      'UPDATE enrollments SET status = ?, token_refunded = ?, updated_at = NOW() WHERE id = ?',
      [enrollment.status, enrollment.tokenRefunded, enrollment.id],
    );
  }
}
