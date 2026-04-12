import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTierNotFoundError, DuplicateMembershipTierNameError } from '../../domain/membership-tier.errors.js';
import { UpdateMembershipTierDto, MembershipTierResponseDto } from '../membership-tiers.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class UpdateMembershipTierUseCase {
  constructor(private readonly tierRepo: IMembershipTierRepository) {}

  async execute(id: string, dto: UpdateMembershipTierDto): Promise<Result<MembershipTierResponseDto, MembershipTierNotFoundError | DuplicateMembershipTierNameError>> {
    const tier = await this.tierRepo.findById(id);
    if (!tier) {
      return Err(new MembershipTierNotFoundError(id));
    }

    if (dto.name && dto.name !== tier.name) {
      const existing = await this.tierRepo.findByName(dto.name);
      if (existing) {
        return Err(new DuplicateMembershipTierNameError(dto.name));
      }
    }

    const updatedTier = tier.update({
      name: dto.name ?? tier.name,
      level: dto.level ?? tier.level,
      description: dto.description !== undefined ? dto.description : tier.description,
    });

    await this.tierRepo.update(updatedTier);

    return Ok({
      id: updatedTier.id,
      name: updatedTier.name,
      level: updatedTier.level,
      description: updatedTier.description,
      createdAt: updatedTier.createdAt.toISOString(),
      updatedAt: updatedTier.updatedAt.toISOString(),
    });
  }
}
