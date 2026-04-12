export class ClassNotFoundError extends Error {
  constructor(id: string) {
    super(`Class with ID ${id} not found`);
    this.name = 'ClassNotFoundError';
  }
}

export class InvalidInstructorRoleError extends Error {
  constructor(userId: string) {
    super(`User ${userId} does not have high enough role to be an instructor (must be INSTRUCTOR or ADMIN)`);
    this.name = 'InvalidInstructorRoleError';
  }
}

export class InactiveDisciplineError extends Error {
  constructor(disciplineId: string) {
    super(`Discipline ${disciplineId} is inactive and cannot be assigned to new classes`);
    this.name = 'InactiveDisciplineError';
  }
}
