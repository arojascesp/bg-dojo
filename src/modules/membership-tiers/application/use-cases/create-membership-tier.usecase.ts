import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTier } from '../../domain/membership-tier.entity.js';
import { DuplicateMembershipTierNameError } from '../../domain/membership-tier.errors.js';
import { CreateMembershipTierDto, MembershipTierResponseDto } from '../membership-tiers.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class CreateMembershipTierUseCase {
  constructor(private readonly tierRepo: IMembershipTierRepository) {}

  async execute(dto: CreateMembershipTierDto): Promise<Result<MembershipTierResponseDto, DuplicateMembershipTierNameError>> {
    const existing = await this.tierRepo.findByName(dto.name);
    if (existing) return Err(new DuplicateMembershipTierNameError(dto.name));

    const tier = MembershipTier.create({
      name: dto.name,
      level: dto.level,
      description: dto.description ?? null,
    });

    await this.tierRepo.save(tier);

    return Ok({
      id: tier.id,
      name: tier.name,
      level: tier.level,
      description: tier.description,
      createdAt: tier.createdAt.toISOString(),
      updatedAt: tier.updatedAt.toISOString(),
    });
  }
}
