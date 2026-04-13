import { IClassRepository } from '../domain/class.repository.js';
import { IDisciplineRepository } from '../../disciplines/domain/discipline.repository.js';
import { IUserRepository } from '../../users/domain/user.repository.js';
import { CreateClassUseCase } from './use-cases/create-class.usecase.js';
import { ListClassesUseCase } from './use-cases/list-classes.usecase.js';
import { UpdateClassUseCase } from './use-cases/update-class.usecase.js';
import { CreateClassDto, UpdateClassDto, ClassResponseDto } from './classes.dto.js';
import { Result } from '../../../shared/domain/result.js';

export class ClassesService {
  private readonly createUC: CreateClassUseCase;
  private readonly listUC: ListClassesUseCase;
  private readonly updateUC: UpdateClassUseCase;

  constructor(
    classRepo: IClassRepository,
    disciplineRepo: IDisciplineRepository,
    userRepo: IUserRepository,
  ) {
    this.createUC = new CreateClassUseCase(classRepo, disciplineRepo, userRepo);
    this.listUC = new ListClassesUseCase(classRepo);
    this.updateUC = new UpdateClassUseCase(classRepo, disciplineRepo, userRepo);
  }

  create(dto: CreateClassDto): Promise<Result<ClassResponseDto, Error>> {
    return this.createUC.execute(dto);
  }

  findAll(filters?: { disciplineId?: string; instructorId?: string; activeOnly?: boolean }): Promise<Result<ClassResponseDto[], never>> {
    return this.listUC.execute(filters);
  }

  update(id: string, dto: UpdateClassDto): Promise<Result<ClassResponseDto, Error>> {
    return this.updateUC.execute(id, dto);
  }
}
