import { RowDataPacket } from 'mysql2';
import { User } from '../../domain/user.entity.js';
import { UserRole, UserStatus } from '../../domain/user.types.js';

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: string;
  membership_tier_id: string | null;
  is_abstract: number;
  status: string;
  token_balance: number;
  has_unlimited_tokens: number;
  tokens_expire_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export { UserRow };

export class UserMapper {
  static toDomain(row: UserRow): User {
    return User.reconstitute(
      row.id,
      {
        email: row.email,
        name: row.name,
        passwordHash: row.password_hash,
        role: row.role as UserRole,
        membershipTierId: row.membership_tier_id,
        isAbstract: Boolean(row.is_abstract),
        status: row.status as UserStatus,
        tokenBalance: row.token_balance,
        hasUnlimitedTokens: Boolean(row.has_unlimited_tokens),
        tokensExpireAt: row.tokens_expire_at,
      },
      row.created_at,
      row.updated_at,
    );
  }
}
