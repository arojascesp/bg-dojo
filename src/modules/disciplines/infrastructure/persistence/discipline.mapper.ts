import { RowDataPacket } from 'mysql2';
import { Discipline } from '../../domain/discipline.entity.js';

interface DisciplineRow extends RowDataPacket {
  id: string;
  name: string;
  description: string | null;
  tier_id: string | null;
  is_active: number;
  created_at: Date;
  updated_at: Date;
}

export { DisciplineRow };

export class DisciplineMapper {
  static toDomain(row: DisciplineRow): Discipline {
    return Discipline.reconstitute(
      row.id,
      {
        name: row.name,
        description: row.description,
        isActive: row.is_active === 1,
        tierId: row.tier_id,
      },
      row.created_at,
      row.updated_at,
    );
  }
}
