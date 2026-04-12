import { RowDataPacket } from 'mysql2';
import { Session, SessionStatus } from '../../domain/session.entity.js';

interface SessionRow extends RowDataPacket {
  id: string;
  class_id: string;
  instructor_id: string;
  start_time: Date;
  end_time: Date;
  status: string;
  current_capacity: number;
  created_at: Date;
  updated_at: Date;
}

export { SessionRow };

export class SessionMapper {
  static toDomain(row: SessionRow): Session {
    return Session.reconstitute(
      row.id,
      {
        classId: row.class_id,
        instructorId: row.instructor_id,
        startTime: row.start_time,
        endTime: row.end_time,
        status: row.status as SessionStatus,
        currentCapacity: row.current_capacity,
      },
      row.created_at,
      row.updated_at,
    );
  }
}
