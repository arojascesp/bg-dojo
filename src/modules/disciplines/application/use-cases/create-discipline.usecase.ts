import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { Discipline } from '../../domain/discipline.entity.js';
import { DuplicateDisciplineNameError } from '../../domain/discipline.errors.js';
import { CreateDisciplineDto, DisciplineResponseDto } from '../disciplines.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class CreateDisciplineUseCase {
  constructor(private readonly disciplineRepo: IDisciplineRepository) {}

  async execute(dto: CreateDisciplineDto): Promise<Result<DisciplineResponseDto, DuplicateDisciplineNameError>> {
    const existing = await this.disciplineRepo.findByName(dto.name);
    if (existing) return Err(new DuplicateDisciplineNameError(dto.name));

    const discipline = Discipline.create({
      name: dto.name,
      description: dto.description,
      tierId: dto.tierId,
    });

    await this.disciplineRepo.save(discipline);

    return Ok({
      id: discipline.id,
      name: discipline.name,
      description: discipline.description,
      tierId: discipline.tierId,
      isActive: discipline.isActive,
      createdAt: discipline.createdAt.toISOString(),
      updatedAt: discipline.updatedAt.toISOString(),
    });
  }
}
