import { IMembershipTierRepository } from '../domain/membership-tier.repository.js';
import { CreateMembershipTierUseCase } from './use-cases/create-membership-tier.usecase.js';
import { ListMembershipTiersUseCase } from './use-cases/list-membership-tiers.usecase.js';
import { UpdateMembershipTierUseCase } from './use-cases/update-membership-tier.usecase.js';
import { DeleteMembershipTierUseCase } from './use-cases/delete-membership-tier.usecase.js';
import { CreateMembershipTierDto, UpdateMembershipTierDto, MembershipTierResponseDto } from './membership-tiers.dto.js';
import { Result } from '../../../shared/domain/result.js';
import { DuplicateMembershipTierNameError, MembershipTierInUseError, MembershipTierNotFoundError } from '../domain/membership-tier.errors.js';

export class MembershipTiersService {
  private readonly createUC: CreateMembershipTierUseCase;
  private readonly listUC: ListMembershipTiersUseCase;
  private readonly updateUC: UpdateMembershipTierUseCase;
  private readonly deleteUC: DeleteMembershipTierUseCase;

  constructor(tierRepo: IMembershipTierRepository) {
    this.createUC = new CreateMembershipTierUseCase(tierRepo);
    this.listUC = new ListMembershipTiersUseCase(tierRepo);
    this.updateUC = new UpdateMembershipTierUseCase(tierRepo);
    this.deleteUC = new DeleteMembershipTierUseCase(tierRepo);
  }

  create(dto: CreateMembershipTierDto): Promise<Result<MembershipTierResponseDto, DuplicateMembershipTierNameError>> {
    return this.createUC.execute(dto);
  }

  findAll(): Promise<Result<MembershipTierResponseDto[], never>> {
    return this.listUC.execute();
  }

  delete(id: string): Promise<Result<void, MembershipTierNotFoundError | MembershipTierInUseError>> {
    return this.deleteUC.execute(id);
  }

  update(id: string, dto: UpdateMembershipTierDto): Promise<Result<MembershipTierResponseDto, MembershipTierNotFoundError | DuplicateMembershipTierNameError>> {
    return this.updateUC.execute(id, dto);
  }
}
