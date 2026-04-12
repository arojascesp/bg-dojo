import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DeleteDisciplineUseCase } from './delete-discipline.usecase.js';
import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { Discipline } from '../../domain/discipline.entity.js';
import { DisciplineNotFoundError, DisciplineInUseError } from '../../domain/discipline.errors.js';

describe('DeleteDisciplineUseCase', () => {
  let repository: IDisciplineRepository;
  let useCase: DeleteDisciplineUseCase;

  beforeEach(() => {
    repository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByName: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    } as any;
    useCase = new DeleteDisciplineUseCase(repository);
  });

  it('should delete a discipline successfully', async () => {
    const discipline = Discipline.reconstitute('123', {
      name: 'BJJ',
      description: 'Brazilian Jiu Jitsu',
      isActive: true,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(discipline);
    vi.spyOn(repository, 'delete').mockResolvedValue();

    const result = await useCase.execute('123');

    expect(result.ok).toBe(true);
    expect(repository.delete).toHaveBeenCalledWith('123');
  });

  it('should return error if discipline does not exist', async () => {
    vi.spyOn(repository, 'findById').mockResolvedValue(null);

    const result = await useCase.execute('non-existent');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(DisciplineNotFoundError);
    }
  });

  it('should return error if discipline is in use', async () => {
    const discipline = Discipline.reconstitute('123', {
      name: 'BJJ',
      description: 'Brazilian Jiu Jitsu',
      isActive: true,
    }, new Date(), new Date());

    vi.spyOn(repository, 'findById').mockResolvedValue(discipline);
    vi.spyOn(repository, 'delete').mockRejectedValue(new DisciplineInUseError('123'));

    const result = await useCase.execute('123');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(DisciplineInUseError);
    }
  });
});
