import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { IUserRepository } from '../../domain/user.repository.js';
import { User } from '../../domain/user.entity.js';
import { UserMapper, UserRow } from './user.mapper.js';
import { PaginationParams, PaginatedResult, paginate } from '../../../../shared/domain/pagination.js';

export class UserRepositoryImpl implements IUserRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(params: PaginationParams): Promise<PaginatedResult<User>> {
    const offset = (params.page - 1) * params.limit;

    const [countRows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) as total FROM users',
    );
    const total = (countRows[0] as { total: number }).total;

    const [rows] = await this.pool.query<UserRow[]>(
      'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [params.limit, offset],
    );
    const users = rows.map((row) => UserMapper.toDomain(row));

    return paginate(users, total, params);
  }

  async findById(id: string): Promise<User | null> {
    const [rows] = await this.pool.execute<UserRow[]>(
      'SELECT * FROM users WHERE id = ?',
      [id],
    );
    return rows.length > 0 ? UserMapper.toDomain(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [rows] = await this.pool.execute<UserRow[]>(
      'SELECT * FROM users WHERE email = ?',
      [email],
    );
    return rows.length > 0 ? UserMapper.toDomain(rows[0]) : null;
  }

  async save(user: User): Promise<void> {
    await this.pool.query<ResultSetHeader>(
      `INSERT INTO users (id, email, name, password_hash, role, membership_tier_id, is_abstract, status, token_balance, has_unlimited_tokens, tokens_expire_at, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.email,
        user.name,
        user.passwordHash,
        user.role,
        user.membershipTierId,
        user.isAbstract,
        user.status,
        user.tokenBalance,
        user.hasUnlimitedTokens,
        user.tokensExpireAt,
        user.createdAt,
        user.updatedAt,
      ],
    );
  }

  async update(user: User): Promise<void> {
    await this.pool.execute<ResultSetHeader>(
      `UPDATE users 
       SET email = ?, name = ?, password_hash = ?, role = ?, membership_tier_id = ?, 
           is_abstract = ?, status = ?, token_balance = ?, has_unlimited_tokens = ?, tokens_expire_at = ?, updated_at = NOW() 
       WHERE id = ?`,
      [
        user.email,
        user.name,
        user.passwordHash,
        user.role,
        user.membershipTierId,
        user.isAbstract,
        user.status,
        user.tokenBalance,
        user.hasUnlimitedTokens,
        user.tokensExpireAt,
        user.id,
      ],
    );
  }

  async delete(id: string): Promise<void> {
    await this.pool.execute<ResultSetHeader>('DELETE FROM users WHERE id = ?', [id]);
  }
}
