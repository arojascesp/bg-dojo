import { Class } from './class.entity.js';

export interface IClassRepository {
  findAll(filters?: { disciplineId?: string; instructorId?: string; activeOnly?: boolean }): Promise<Class[]>;
  findById(id: string): Promise<Class | null>;
  save(classEntity: Class): Promise<void>;
  update(classEntity: Class): Promise<void>;
}
