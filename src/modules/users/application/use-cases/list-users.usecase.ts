import { IUserRepository } from '../../domain/user.repository.js';
import { UserResponseDto } from '../users.dto.js';
import { Result, Ok } from '../../../../shared/domain/result.js';
import { PaginationParams, PaginatedResult } from '../../../../shared/domain/pagination.js';

export class ListUsersUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(params: PaginationParams): Promise<Result<PaginatedResult<UserResponseDto>, never>> {
    const paginated = await this.userRepo.findAll(params);

    const data: UserResponseDto[] = paginated.data.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      membershipTierId: user.membershipTierId,
      status: user.status,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    }));

    return Ok({
      data,
      total: paginated.total,
      page: paginated.page,
      limit: paginated.limit,
      totalPages: paginated.totalPages,
    });
  }
}
