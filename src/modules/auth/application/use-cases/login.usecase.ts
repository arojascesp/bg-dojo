import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { IUserRepository } from '../../../users/domain/user.repository.js';
import { env } from '../../../../config/env.js';
import { Result, Ok, Err } from '../../../../shared/domain/result.js';
import { LoginRequestDto, LoginResponseDto } from '../auth.dto.js';

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Invalid email or password');
    this.name = 'InvalidCredentialsError';
  }
}

export class LoginUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(dto: LoginRequestDto): Promise<Result<LoginResponseDto, InvalidCredentialsError>> {
    const user = await this.userRepo.findByEmail(dto.email);

    if (!user) {
      return Err(new InvalidCredentialsError());
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      return Err(new InvalidCredentialsError());
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
    );

    return Ok({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  }
}
