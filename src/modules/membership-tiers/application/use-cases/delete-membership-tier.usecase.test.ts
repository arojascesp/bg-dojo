import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DeleteMembershipTierUseCase } from './delete-membership-tier.usecase.js';
import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTier } from '../../domain/membership-tier.entity.js';
import { MembershipTierNotFoundError, MembershipTierInUseError } from '../../domain/membership-tier.errors.js';

describe('DeleteMembershipTierUseCase', () => {
  let repository: IMembershipTierRepository;
  let useCase: DeleteMembershipTierUseCase;

  beforeEach(() => {
    repository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByName: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    } as any;
    useCase = new DeleteMembershipTierUseCase(repository);
  });

  it('should delete a tier successfully', async () => {
    const tier = MembershipTier.reconstitute('123', {
      name: 'Basic',
      level: 1,
      description: 'Basic tier',
      tokensPerRenewal: 10,
      isUnlimited: false,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(tier);
    vi.spyOn(repository, 'delete').mockResolvedValue();

    const result = await useCase.execute('123');

    expect(result.ok).toBe(true);
    expect(repository.delete).toHaveBeenCalledWith('123');
  });

  it('should return error if tier does not exist', async () => {
    vi.spyOn(repository, 'findById').mockResolvedValue(null);

    const result = await useCase.execute('non-existent');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(MembershipTierNotFoundError);
    }
  });

  it('should return error if tier is in use', async () => {
    const tier = MembershipTier.reconstitute('123', {
      name: 'Basic',
      level: 1,
      description: 'Basic tier',
      tokensPerRenewal: 10,
      isUnlimited: false,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(tier);
    vi.spyOn(repository, 'delete').mockRejectedValue(new MembershipTierInUseError('123'));

    const result = await useCase.execute('123');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(MembershipTierInUseError);
    }
  });
});
