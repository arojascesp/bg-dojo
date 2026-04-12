import { IUserRepository } from '../domain/user.repository.js';
import { CreateUserUseCase } from './use-cases/create-user.usecase.js';
import { GetUserByEmailUseCase } from './use-cases/get-user-by-email.usecase.js';
import { ListUsersUseCase } from './use-cases/list-users.usecase.js';
import { CreateUserDto, UserResponseDto } from './users.dto.js';
import { Result } from '../../../shared/domain/result.js';
import { PaginationParams, PaginatedResult } from '../../../shared/domain/pagination.js';
import { DuplicateEmailError, UserNotFoundError } from '../domain/user.errors.js';

export class UsersService {
  private readonly createUserUC: CreateUserUseCase;
  private readonly getUserByEmailUC: GetUserByEmailUseCase;
  private readonly listUsersUC: ListUsersUseCase;

  constructor(userRepo: IUserRepository) {
    this.createUserUC = new CreateUserUseCase(userRepo);
    this.getUserByEmailUC = new GetUserByEmailUseCase(userRepo);
    this.listUsersUC = new ListUsersUseCase(userRepo);
  }

  create(dto: CreateUserDto): Promise<Result<UserResponseDto, DuplicateEmailError>> {
    return this.createUserUC.execute(dto);
  }

  findByEmail(email: string): Promise<Result<UserResponseDto, UserNotFoundError>> {
    return this.getUserByEmailUC.execute(email);
  }

  findAll(params: PaginationParams): Promise<Result<PaginatedResult<UserResponseDto>, never>> {
    return this.listUsersUC.execute(params);
  }
}
