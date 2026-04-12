import { RowDataPacket } from 'mysql2';
import { MembershipTier } from '../../domain/membership-tier.entity.js';

interface MembershipTierRow extends RowDataPacket {
  id: string;
  name: string;
  level: number;
  description: string | null;
  tokens_per_renewal: number;
  is_unlimited: number; // BOOLEAN is TINYINT(1) in MySQL
  created_at: Date;
  updated_at: Date;
}

export { MembershipTierRow };

export class MembershipTierMapper {
  static toDomain(row: MembershipTierRow): MembershipTier {
    return MembershipTier.reconstitute(
      row.id,
      {
        name: row.name,
        level: row.level,
        description: row.description,
        tokensPerRenewal: row.tokens_per_renewal,
        isUnlimited: Boolean(row.is_unlimited),
      },
      row.created_at,
      row.updated_at,
    );
  }
}
