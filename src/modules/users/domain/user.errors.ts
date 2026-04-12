export class UserNotFoundError extends Error {
  readonly name = 'UserNotFoundError';
  constructor(identifier: string) {
    super(`User with identifier "${identifier}" not found`);
  }
}

export class DuplicateEmailError extends Error {
  readonly name = 'DuplicateEmailError';
  constructor(email: string) {
    super(`Email "${email}" is already registered`);
  }
}
