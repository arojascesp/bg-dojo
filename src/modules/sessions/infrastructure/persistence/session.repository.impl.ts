import { Pool, ResultSetHeader } from 'mysql2/promise';
import { ISessionRepository } from '../../domain/session.repository.js';
import { Session } from '../../domain/session.entity.js';
import { SessionMapper, SessionRow } from './session.mapper.js';

export class SessionRepositoryImpl implements ISessionRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(filters?: { classId?: string; fromDate?: Date; toDate?: Date }): Promise<Session[]> {
    let query = 'SELECT * FROM sessions WHERE 1=1';
    const params: any[] = [];

    if (filters?.classId) {
      query += ' AND class_id = ?';
      params.push(filters.classId);
    }
    if (filters?.fromDate) {
      query += ' AND start_time >= ?';
      params.push(filters.fromDate);
    }
    if (filters?.toDate) {
      query += ' AND start_time <= ?';
      params.push(filters.toDate);
    }

    query += ' ORDER BY start_time ASC';

    const [rows] = await this.pool.execute<SessionRow[]>(query, params);
    return rows.map(SessionMapper.toDomain);
  }

  async findById(id: string): Promise<Session | null> {
    const [rows] = await this.pool.execute<SessionRow[]>(
      'SELECT * FROM sessions WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? SessionMapper.toDomain(rows[0]) : null;
  }

  async findByClassAndTime(classId: string, startTime: Date): Promise<Session | null> {
    const [rows] = await this.pool.execute<SessionRow[]>(
      'SELECT * FROM sessions WHERE class_id = ? AND start_time = ?',
      [classId, startTime],
    );
    return rows.length > 0 ? SessionMapper.toDomain(rows[0]) : null;
  }

  async save(session: Session): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `INSERT INTO sessions (id, class_id, instructor_id, start_time, end_time, status, current_capacity, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.classId,
        session.instructorId,
        session.startTime,
        session.endTime,
        session.status,
        session.currentCapacity,
        session.createdAt,
        session.updatedAt,
      ],
    );
  }

  async update(session: Session): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `UPDATE sessions SET status = ?, current_capacity = ?, updated_at = NOW() WHERE id = ?`,
      [session.status, session.currentCapacity, session.id],
    );
  }
}
