import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTierResponseDto } from '../membership-tiers.dto.js';
import { Result, Ok } from '../../../../shared/domain/result.js';

export class ListMembershipTiersUseCase {
  constructor(private readonly tierRepo: IMembershipTierRepository) {}

  async execute(): Promise<Result<MembershipTierResponseDto[], never>> {
    const tiers = await this.tierRepo.findAll();

    const data = tiers.map((tier) => ({
      id: tier.id,
      name: tier.name,
      level: tier.level,
      description: tier.description,
      createdAt: tier.createdAt.toISOString(),
      updatedAt: tier.updatedAt.toISOString(),
    }));

    return Ok(data);
  }
}
