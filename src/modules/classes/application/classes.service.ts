import { IClassRepository } from '../domain/class.repository.js';
import { IDisciplineRepository } from '../../disciplines/domain/discipline.repository.js';
import { IUserRepository } from '../../users/domain/user.repository.js';
import { CreateClassUseCase } from './use-cases/create-class.usecase.js';
import { ListClassesUseCase } from './use-cases/list-classes.usecase.js';
import { CreateClassDto, ClassResponseDto } from './classes.dto.js';
import { Result } from '../../../shared/domain/result.js';

export class ClassesService {
  private readonly createUC: CreateClassUseCase;
  private readonly listUC: ListClassesUseCase;

  constructor(
    classRepo: IClassRepository,
    disciplineRepo: IDisciplineRepository,
    userRepo: IUserRepository,
  ) {
    this.createUC = new CreateClassUseCase(classRepo, disciplineRepo, userRepo);
    this.listUC = new ListClassesUseCase(classRepo);
  }

  create(dto: CreateClassDto): Promise<Result<ClassResponseDto, Error>> {
    return this.createUC.execute(dto);
  }

  findAll(filters?: { disciplineId?: string; instructorId?: string; activeOnly?: boolean }): Promise<Result<ClassResponseDto[], never>> {
    return this.listUC.execute(filters);
  }
}
