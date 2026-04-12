import { IDisciplineRepository } from '../domain/discipline.repository.js';
import { CreateDisciplineUseCase } from './use-cases/create-discipline.usecase.js';
import { ListDisciplinesUseCase } from './use-cases/list-disciplines.usecase.js';
import { UpdateDisciplineUseCase } from './use-cases/update-discipline.usecase.js';
import { DeleteDisciplineUseCase } from './use-cases/delete-discipline.usecase.js';
import { CreateDisciplineDto, UpdateDisciplineDto, DisciplineResponseDto } from './disciplines.dto.js';
import { Result } from '../../../shared/domain/result.js';
import { DuplicateDisciplineNameError, DisciplineInUseError, DisciplineNotFoundError } from '../domain/discipline.errors.js';

export class DisciplinesService {
  private readonly createUC: CreateDisciplineUseCase;
  private readonly listUC: ListDisciplinesUseCase;
  private readonly updateUC: UpdateDisciplineUseCase;
  private readonly deleteUC: DeleteDisciplineUseCase;

  constructor(repo: IDisciplineRepository) {
    this.createUC = new CreateDisciplineUseCase(repo);
    this.listUC = new ListDisciplinesUseCase(repo);
    this.updateUC = new UpdateDisciplineUseCase(repo);
    this.deleteUC = new DeleteDisciplineUseCase(repo);
  }

  create(dto: CreateDisciplineDto): Promise<Result<DisciplineResponseDto, DuplicateDisciplineNameError>> {
    return this.createUC.execute(dto);
  }

  findAll(): Promise<Result<DisciplineResponseDto[], never>> {
    return this.listUC.execute();
  }

  update(id: string, dto: UpdateDisciplineDto): Promise<Result<DisciplineResponseDto, DisciplineNotFoundError | DuplicateDisciplineNameError>> {
    return this.updateUC.execute(id, dto);
  }

  delete(id: string): Promise<Result<void, DisciplineNotFoundError | DisciplineInUseError>> {
    return this.deleteUC.execute(id);
  }
}
