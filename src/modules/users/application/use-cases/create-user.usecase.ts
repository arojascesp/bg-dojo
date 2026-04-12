import { IUserRepository } from '../../domain/user.repository.js';
import { User } from '../../domain/user.entity.js';
import { DuplicateEmailError } from '../../domain/user.errors.js';
import { UserRole, UserStatus } from '../../domain/user.types.js';
import { CreateUserDto, UserResponseDto } from '../users.dto.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';
import bcrypt from 'bcryptjs';

export class CreateUserUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(dto: CreateUserDto): Promise<Result<UserResponseDto, DuplicateEmailError>> {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) return Err(new DuplicateEmailError(dto.email));

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = User.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: dto.role as UserRole,
      membershipTierId: dto.membershipTierId ?? null,
      isAbstract: false,
      status: UserStatus.ACTIVE,
    });

    await this.userRepo.save(user);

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
