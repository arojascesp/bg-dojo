import { Pool, ResultSetHeader } from 'mysql2/promise';
import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTier } from '../../domain/membership-tier.entity.js';
import { MembershipTierMapper, MembershipTierRow } from './membership-tier.mapper.js';
import { MembershipTierInUseError } from '../../domain/membership-tier.errors.js';

export class MembershipTierRepositoryImpl implements IMembershipTierRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(): Promise<MembershipTier[]> {
    const [rows] = await this.pool.execute<MembershipTierRow[]>(
      'SELECT * FROM membership_tiers ORDER BY level ASC',
    );
    return rows.map((row) => MembershipTierMapper.toDomain(row));
  }

  async findById(id: string): Promise<MembershipTier | null> {
    const [rows] = await this.pool.execute<MembershipTierRow[]>(
      'SELECT * FROM membership_tiers WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? MembershipTierMapper.toDomain(rows[0]) : null;
  }

  async findByName(name: string): Promise<MembershipTier | null> {
    const [rows] = await this.pool.execute<MembershipTierRow[]>(
      'SELECT * FROM membership_tiers WHERE name = ?',
      [name],
    );
    return rows.length > 0 ? MembershipTierMapper.toDomain(rows[0]) : null;
  }

  async save(tier: MembershipTier): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      'INSERT INTO membership_tiers (id, name, level, description, tokens_per_renewal, is_unlimited, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [tier.id, tier.name, tier.level, tier.description, tier.tokensPerRenewal, tier.isUnlimited, tier.createdAt, tier.updatedAt],
    );
  }

  async update(tier: MembershipTier): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      'UPDATE membership_tiers SET name = ?, level = ?, description = ?, tokens_per_renewal = ?, is_unlimited = ?, updated_at = NOW() WHERE id = ?',
      [tier.name, tier.level, tier.description, tier.tokensPerRenewal, tier.isUnlimited, tier.id],
    );
  }

  async delete(id: string): Promise<void> {
    try {
      await this.pool.execute<ResultSetHeader>('DELETE FROM membership_tiers WHERE id = ?', [id]);
    } catch (error: any) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new MembershipTierInUseError(id);
      }
      throw error;
    }
  }
}
