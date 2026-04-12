import { IDisciplineRepository } from '../../domain/discipline.repository.js';
import { DisciplineNotFoundError, DisciplineInUseError } from '../../domain/discipline.errors.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class DeleteDisciplineUseCase {
  constructor(private readonly disciplineRepo: IDisciplineRepository) {}

  async execute(id: string): Promise<Result<void, DisciplineNotFoundError | DisciplineInUseError>> {
    const discipline = await this.disciplineRepo.findById(id);
    if (!discipline) {
      return Err(new DisciplineNotFoundError(id));
    }

    try {
      await this.disciplineRepo.delete(id);
      return Ok(undefined);
    } catch (error) {
      if (error instanceof DisciplineInUseError) {
        return Err(error);
      }
      throw error;
    }
  }
}
