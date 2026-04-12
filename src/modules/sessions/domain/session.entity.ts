import { BaseEntity } from '../../../shared/domain/base.entity.js';

export enum SessionStatus {
  SCHEDULED = 'SCHEDULED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

interface SessionProps {
  classId: string;
  instructorId: string;
  startTime: Date;
  endTime: Date;
  status: SessionStatus;
  currentCapacity: number;
}

export class Session extends BaseEntity<SessionProps> {
  get classId(): string { return this.props.classId; }
  get instructorId(): string { return this.props.instructorId; }
  get startTime(): Date { return this.props.startTime; }
  get endTime(): Date { return this.props.endTime; }
  get status(): SessionStatus { return this.props.status; }
  get currentCapacity(): number { return this.props.currentCapacity; }

  static create(props: Omit<SessionProps, 'status' | 'currentCapacity'>): Session {
    return new Session({
      ...props,
      status: SessionStatus.SCHEDULED,
      currentCapacity: 0,
    });
  }

  static reconstitute(id: string, props: SessionProps, createdAt: Date, updatedAt: Date): Session {
    return new Session(props, id, createdAt, updatedAt);
  }

  incrementCapacity(): void {
    this.props.currentCapacity += 1;
  }

  decrementCapacity(): void {
    this.props.currentCapacity = Math.max(0, this.props.currentCapacity - 1);
  }
}
