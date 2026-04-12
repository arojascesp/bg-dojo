import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UpdateMembershipTierUseCase } from './update-membership-tier.usecase.js';
import { IMembershipTierRepository } from '../../domain/membership-tier.repository.js';
import { MembershipTier } from '../../domain/membership-tier.entity.js';
import { MembershipTierNotFoundError, DuplicateMembershipTierNameError } from '../../domain/membership-tier.errors.js';

describe('UpdateMembershipTierUseCase', () => {
  let repository: IMembershipTierRepository;
  let useCase: UpdateMembershipTierUseCase;

  beforeEach(() => {
    repository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByName: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    } as any;
    useCase = new UpdateMembershipTierUseCase(repository);
  });

  it('should update a tier successfully', async () => {
    const tier = MembershipTier.reconstitute('123', {
      name: 'Basic',
      level: 1,
      description: 'Basic tier',
      tokensPerRenewal: 10,
      isUnlimited: false,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(tier);
    vi.spyOn(repository, 'update').mockResolvedValue();

    const result = await useCase.execute('123', { name: 'Premium', level: 5 });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe('Premium');
      expect(result.value.level).toBe(5);
    }
    expect(repository.update).toHaveBeenCalled();
  });

  it('should return error if tier does not exist', async () => {
    vi.spyOn(repository, 'findById').mockResolvedValue(null);

    const result = await useCase.execute('non-existent', { name: 'New Name' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(MembershipTierNotFoundError);
    }
  });

  it('should return error if name already exists', async () => {
    const tier = MembershipTier.reconstitute('123', {
      name: 'Basic',
      level: 1,
      description: 'Basic tier',
      tokensPerRenewal: 10,
      isUnlimited: false,
    }, new Date(), new Date());

    const otherTier = MembershipTier.reconstitute('456', {
      name: 'Premium',
      level: 5,
      description: 'Premium tier',
      tokensPerRenewal: 50,
      isUnlimited: true,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(tier);
    vi.spyOn(repository, 'findByName').mockResolvedValue(otherTier);

    const result = await useCase.execute('123', { name: 'Premium' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(DuplicateMembershipTierNameError);
    }
  });
});
