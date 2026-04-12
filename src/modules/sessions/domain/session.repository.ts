import { Session } from './session.entity.js';

export interface ISessionRepository {
  findAll(filters?: { classId?: string; fromDate?: Date; toDate?: Date }): Promise<Session[]>;
  findById(id: string): Promise<Session | null>;
  findByClassAndTime(classId: string, startTime: Date): Promise<Session | null>;
  save(session: Session): Promise<void>;
  update(session: Session): Promise<void>;
}
