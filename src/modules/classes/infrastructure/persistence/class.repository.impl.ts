import { Pool, ResultSetHeader } from 'mysql2/promise';
import { IClassRepository } from '../../domain/class.repository.js';
import { Class } from '../../domain/class.entity.js';
import { ClassMapper, ClassRow } from './class.mapper.js';

export class ClassRepositoryImpl implements IClassRepository {
  constructor(private readonly pool: Pool) {}
	findById(id: string): Promise<Class | null> {
		throw new Error('Method not implemented.');
	}
	save(classEntity: Class): Promise<void> {
		throw new Error('Method not implemented.');
	}
	update(classEntity: Class): Promise<void> {
		throw new Error('Method not implemented.');
	}

  async findAll(filters?: { disciplineId?: string; instructorId?: string; activeOnly?: boolean }): Promise<Class[]> {
    let query = `
      SELECT c.*,
	   r.id as rule_id, r.frequency, r.days_of_week, r.start_date, r.end_date
      FROM classes c
      LEFT JOIN recurrence_rules r ON c.id = r.class_id
      WHERE 1=1
    `;
    const params: (string | number)[] = [];

    if (filters?.disciplineId) {
      query += ' AND c.discipline_id = ?';
      params.push(filters.disciplineId);
    }
    if (filters?.instructorId) {
      query += ' AND c.instructor_id = ?';
      params.push(filters.instructorId);
    }
    if (filters?.activeOnly) {
      query += ' AND c.is_active = 1';
    }

    query += ' ORDER BY c.created_at DESC';

    const [rows] = await this.pool.execute<ClassRow[]>(query, params);
		console.log({rows_days_of_week: rows.map(r => r.days_of_week), type: typeof rows[0].days_of_week})
    return rows.map((row) => ClassMapper.toDomain(row));
  }

  async findById(id: string): Promise<Class | null> {
    const query = `
      SELECT c.id as id,
						 c.title as title,
						 c.discipline_id as disciplineId,
						 c.instructor_id as instructorId,
						 c.capacity as capacity,
						 c.min_membership_tier_id as minMembershipTierId,
						 c.class_type as classType,
						 c.is_active as isActive,
						 c.location as location,
						 c.notes as notes,
						 c.created_by as createdBy,
						 c.created_at as createdAt,
						 c.updated_at as updatedAt,
             r.id as rule_id,
						 r.frequency,
						 r.days_of_week,
						 r.start_time,
						 r.duration_minutes,
						 r.start_date,
						 r.end_date
      FROM classes c
      LEFT JOIN recurrence_rules r ON c.id = r.class_id
      WHERE c.id = ?
    `;
    const [rows] = await this.pool.execute<ClassRow[]>(query, [id]);
    return rows.length > 0 ? ClassMapper.toDomain(rows[0]) : null;
  }

  async save(classEntity: Class): Promise<void> {
    const connection = await this.pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Insert Class
      await connection.query<ResultSetHeader>(
        `INSERT INTO classes (
          id, title, discipline_id, instructor_id, capacity,
          min_membership_tier_id, class_type, is_active,
          location, notes, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          classEntity.id,
          classEntity.title,
          classEntity.disciplineId,
          classEntity.instructorId,
          classEntity.capacity,
          classEntity.minMembershipTierId,
          classEntity.classType,
          classEntity.isActive ? 1 : 0,
          classEntity.location,
          classEntity.notes,
          classEntity.createdBy,
          classEntity.createdAt,
          classEntity.updatedAt,
        ],
      );

      // 2. Insert Recurrence Rule if exists
      if (classEntity.recurrenceRule) {
        const rule = classEntity.recurrenceRule;
				console.log({rules: rule.daysOfWeek})
        await connection.execute<ResultSetHeader>(
          `INSERT INTO recurrence_rules (
            id, class_id, frequency, days_of_week, start_date, end_date, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            rule.id,
            classEntity.id,
            rule.frequency,
            JSON.stringify(rule.daysOfWeek),
            rule.startDate,
            rule.endDate,
            rule.createdAt,
          ],
        );
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async update(classEntity: Class): Promise<void> {
    const connection = await this.pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Update Class
      await connection.execute<ResultSetHeader>(
        `UPDATE classes SET
          title = ?, discipline_id = ?, instructor_id = ?, capacity = ?,
          min_membership_tier_id = ?, class_type = ?, is_active = ?,
          location = ?, notes = ?, updated_at = NOW()
        WHERE id = ?`,
        [
          classEntity.title,
          classEntity.disciplineId,
          classEntity.instructorId,
          classEntity.capacity,
          classEntity.minMembershipTierId,
          classEntity.classType,
          classEntity.isActive ? 1 : 0,
          classEntity.location,
          classEntity.notes,
          classEntity.id,
        ],
      );

      // 2. Update Recurrence Rule (Simple approach: delete & insert for simplicity in this version)
      if (classEntity.recurrenceRule) {
        const rule = classEntity.recurrenceRule;
        await connection.execute('DELETE FROM recurrence_rules WHERE class_id = ?', [classEntity.id]);
        await connection.execute<ResultSetHeader>(
          `INSERT INTO recurrence_rules (
            id, class_id, frequency, days_of_week, start_date, end_date, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            rule.id,
            classEntity.id,
            rule.frequency,
            JSON.stringify(rule.daysOfWeek),
            rule.startDate,
            rule.endDate,
            rule.createdAt,
          ],
        );
      } else {
        await connection.execute('DELETE FROM recurrence_rules WHERE class_id = ?', [classEntity.id]);
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
