import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTierNotFoundError, MembershipTierInUseError } from '../../domain/membership-tier.errors.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class DeleteMembershipTierUseCase {
  constructor(private readonly tierRepo: IMembershipTierRepository) {}

  async execute(id: string): Promise<Result<void, MembershipTierNotFoundError | MembershipTierInUseError>> {
    const tier = await this.tierRepo.findById(id);
    if (!tier) {
      return Err(new MembershipTierNotFoundError(id));
    }

    try {
      await this.tierRepo.delete(id);
      return Ok(undefined);
    } catch (error) {
      if (error instanceof MembershipTierInUseError) {
        return Err(error);
      }
      throw error;
    }
  }
}
