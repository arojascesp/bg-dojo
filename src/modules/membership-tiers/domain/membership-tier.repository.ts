import { MembershipTier } from './membership-tier.entity.js';

export interface IMembershipTierRepository {
  findAll(): Promise<MembershipTier[]>;
  findById(id: string): Promise<MembershipTier | null>;
  findByName(name: string): Promise<MembershipTier | null>;
  save(tier: MembershipTier): Promise<void>;
  update(tier: MembershipTier): Promise<void>;
  delete(id: string): Promise<void>;
}
