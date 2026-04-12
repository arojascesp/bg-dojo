import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { DisciplineNotFoundError, DuplicateDisciplineNameError } from '../../domain/discipline.errors.js';
import { UpdateDisciplineDto, DisciplineResponseDto } from '../disciplines.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class UpdateDisciplineUseCase {
  constructor(private readonly disciplineRepo: IDisciplineRepository) {}

  async execute(id: string, dto: UpdateDisciplineDto): Promise<Result<DisciplineResponseDto, DisciplineNotFoundError | DuplicateDisciplineNameError>> {
    const discipline = await this.disciplineRepo.findById(id);
    if (!discipline) {
      return Err(new DisciplineNotFoundError(id));
    }

    if (dto.name && dto.name !== discipline.name) {
      const existing = await this.disciplineRepo.findByName(dto.name);
      if (existing) {
        return Err(new DuplicateDisciplineNameError(dto.name));
      }
    }

    const updatedDiscipline = discipline.update({
      name: dto.name ?? discipline.name,
      description: dto.description !== undefined ? dto.description : discipline.description,
      isActive: dto.isActive !== undefined ? dto.isActive : discipline.isActive,
      tierId: dto.tierId !== undefined ? dto.tierId : discipline.tierId,
    });

    await this.disciplineRepo.update(updatedDiscipline);

    return Ok({
      id: updatedDiscipline.id,
      name: updatedDiscipline.name,
      description: updatedDiscipline.description,
      tierId: updatedDiscipline.tierId,
      isActive: updatedDiscipline.isActive,
      createdAt: updatedDiscipline.createdAt.toISOString(),
      updatedAt: updatedDiscipline.updatedAt.toISOString(),
    });
  }
}
