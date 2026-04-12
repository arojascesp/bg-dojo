import { RowDataPacket } from 'mysql2';
import { Enrollment, EnrollmentStatus } from '../../domain/enrollment.entity.js';

interface EnrollmentRow extends RowDataPacket {
  id: string;
  user_id: string;
  session_id: string;
  status: string;
  enrolled_at: Date;
  token_refunded: number;
  updated_at: Date;
}

export { EnrollmentRow };

export class EnrollmentMapper {
  static toDomain(row: EnrollmentRow): Enrollment {
    return Enrollment.reconstitute(
      row.id,
      {
        userId: row.user_id,
        sessionId: row.session_id,
        status: row.status as EnrollmentStatus,
        enrolledAt: row.enrolled_at,
        tokenRefunded: Boolean(row.token_refunded),
      },
      row.enrolled_at,
      row.updated_at,
    );
  }
}
