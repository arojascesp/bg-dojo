import { IUserRepository } from '../../domain/user.repository.js';
import { UserNotFoundError } from '../../domain/user.errors.js';
import { UserResponseDto } from '../users.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';

export class GetUserByEmailUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(email: string): Promise<Result<UserResponseDto, UserNotFoundError>> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) return Err(new UserNotFoundError(email));

    return Ok({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      membershipTierId: user.membershipTierId,
      status: user.status,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });
  }
}
