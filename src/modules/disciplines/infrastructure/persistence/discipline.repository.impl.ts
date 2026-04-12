import { Pool, ResultSetHeader } from 'mysql2/promise';
import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { Discipline } from '../../domain/discipline.entity.js';
import { DisciplineMapper, DisciplineRow } from './discipline.mapper.js';
import { DisciplineInUseError } from '../../domain/discipline.errors.js';

export class DisciplineRepositoryImpl implements IDisciplineRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(): Promise<Discipline[]> {
    const [rows] = await this.pool.execute<DisciplineRow[]>(
      'SELECT * FROM disciplines ORDER BY name ASC',
    );
    return rows.map((row) => DisciplineMapper.toDomain(row));
  }

  async findById(id: string): Promise<Discipline | null> {
    const [rows] = await this.pool.execute<DisciplineRow[]>(
      'SELECT * FROM disciplines WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? DisciplineMapper.toDomain(rows[0]) : null;
  }

  async findByName(name: string): Promise<Discipline | null> {
    const [rows] = await this.pool.execute<DisciplineRow[]>(
      'SELECT * FROM disciplines WHERE name = ?',
      [name],
    );
    return rows.length > 0 ? DisciplineMapper.toDomain(rows[0]) : null;
  }

  async save(discipline: Discipline): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `INSERT INTO disciplines (id, name, description, tier_id, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        discipline.id,
        discipline.name,
        discipline.description,
        discipline.tierId,
        discipline.isActive ? 1 : 0,
        discipline.createdAt,
        discipline.updatedAt,
      ],
    );
  }

  async update(discipline: Discipline): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `UPDATE disciplines SET name = ?, description = ?, tier_id = ?, is_active = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        discipline.name,
        discipline.description,
        discipline.tierId,
        discipline.isActive ? 1 : 0,
        discipline.id,
      ],
    );
  }

  async delete(id: string): Promise<void> {
    try {
      await this.pool.execute<ResultSetHeader>('DELETE FROM disciplines WHERE id = ?', [id]);
    } catch (error: any) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new DisciplineInUseError(id);
      }
      throw error;
    }
  }
}
