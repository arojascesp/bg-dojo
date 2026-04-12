export class DisciplineNotFoundError extends Error {
  constructor(id: string) {
    super(`Discipline with ID ${id} not found`);
    this.name = 'DisciplineNotFoundError';
  }
}

export class DuplicateDisciplineNameError extends Error {
  constructor(name: string) {
    super(`Discipline with name "${name}" already exists`);
    this.name = 'DuplicateDisciplineNameError';
  }
}

export class DisciplineInUseError extends Error {
  constructor(id: string) {
    super(`Discipline with ID ${id} is currently in use by one or more classes and cannot be deleted`);
    this.name = 'DisciplineInUseError';
  }
}
