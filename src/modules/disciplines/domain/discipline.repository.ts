import { Discipline } from './discipline.entity.js';

export interface IDisciplineRepository {
  findAll(): Promise<Discipline[]>;
  findById(id: string): Promise<Discipline | null>;
  findByName(name: string): Promise<Discipline | null>;
  save(discipline: Discipline): Promise<void>;
  update(discipline: Discipline): Promise<void>;
  delete(id: string): Promise<void>;
}
