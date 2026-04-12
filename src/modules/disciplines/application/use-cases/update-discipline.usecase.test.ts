import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UpdateDisciplineUseCase } from './update-discipline.usecase.js';
import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { Discipline } from '../../domain/discipline.entity.js';
import { DisciplineNotFoundError, DuplicateDisciplineNameError } from '../../domain/discipline.errors.js';

describe('UpdateDisciplineUseCase', () => {
  let repository: IDisciplineRepository;
  let useCase: UpdateDisciplineUseCase;

  beforeEach(() => {
    repository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByName: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    } as any;
    useCase = new UpdateDisciplineUseCase(repository);
  });

  it('should update a discipline successfully', async () => {
    const discipline = Discipline.reconstitute('123', {
      name: 'BJJ',
      description: 'Brazilian Jiu Jitsu',
      isActive: true,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(discipline);
    vi.spyOn(repository, 'update').mockResolvedValue();

    const result = await useCase.execute('123', { name: 'Judo', isActive: false });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe('Judo');
      expect(result.value.isActive).toBe(false);
    }
    expect(repository.update).toHaveBeenCalled();
  });

  it('should return error if discipline does not exist', async () => {
    vi.spyOn(repository, 'findById').mockResolvedValue(null);

    const result = await useCase.execute('non-existent', { name: 'New Name' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(DisciplineNotFoundError);
    }
  });

  it('should return error if name already exists', async () => {
    const discipline = Discipline.reconstitute('123', {
      name: 'BJJ',
      description: 'Brazilian Jiu Jitsu',
      isActive: true,
    }, new Date(), new Date());

    const otherDiscipline = Discipline.reconstitute('456', {
      name: 'Judo',
      description: 'Judo description',
      isActive: true,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(discipline);
    vi.spyOn(repository, 'findByName').mockResolvedValue(otherDiscipline);

    const result = await useCase.execute('123', { name: 'Judo' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(DuplicateDisciplineNameError);
    }
  });
});
