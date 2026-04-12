import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { DisciplineResponseDto } from '../disciplines.dto.js';
import { Result, Ok } from '../../../../shared/domain/result.js';

export class ListDisciplinesUseCase {
  constructor(private readonly disciplineRepo: IDisciplineRepository) {}

  async execute(): Promise<Result<DisciplineResponseDto[], never>> {
    const disciplines = await this.disciplineRepo.findAll();

    const data = disciplines.map((d) => ({
      id: d.id,
      name: d.name,
      description: d.description,
      isActive: d.isActive,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
      tierId: d.tierId,
    }));

    return Ok(data);
  }
}
