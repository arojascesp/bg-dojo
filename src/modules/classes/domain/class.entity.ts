import { BaseEntity } from '../../../shared/domain/base.entity.js';
import { ClassType, RecurrenceFrequency, DayOfWeek } from './class.types.js';

export interface RecurrenceRuleProps {
  frequency: RecurrenceFrequency;
  daysOfWeek: DayOfWeek[];
  startTime: string;
  durationMinutes: number;
  startDate: Date;
  endDate: Date | null;
  duration: string;
}

export class RecurrenceRule extends BaseEntity<RecurrenceRuleProps> {
  get frequency(): RecurrenceFrequency { return this.props.frequency; }
  get daysOfWeek(): DayOfWeek[] { return this.props.daysOfWeek; }
  get startTime(): string { return this.props.startTime; }
  get durationMinutes(): number { return this.props.durationMinutes; }
  get startDate(): Date { return this.props.startDate; }
  get endDate(): Date | null { return this.props.endDate; }
  get duration(): string { return this.props.duration; }

  static create(props: RecurrenceRuleProps): RecurrenceRule {
    return new RecurrenceRule(props);
  }

  static reconstitute(id: string, props: RecurrenceRuleProps, createdAt: Date, updatedAt: Date): RecurrenceRule {
    return new RecurrenceRule(props, id, createdAt, updatedAt);
  }
}

interface ClassProps {
  title: string;
  disciplineId: string;
  instructorId: string;
  capacity: number;
  minMembershipTierId: string | null;
  classType: ClassType;
  isActive: boolean;
  location: string | null;
  notes: string | null;
  createdBy: string;
  recurrenceRule: RecurrenceRule | null;
  refundWindowHours: number;
}

export class Class extends BaseEntity<ClassProps> {
  get title(): string { return this.props.title; }
  get disciplineId(): string { return this.props.disciplineId; }
  get instructorId(): string { return this.props.instructorId; }
  get capacity(): number { return this.props.capacity; }
  get minMembershipTierId(): string | null { return this.props.minMembershipTierId; }
  get classType(): ClassType { return this.props.classType; }
  get isActive(): boolean { return this.props.isActive; }
  get location(): string | null { return this.props.location; }
  get notes(): string | null { return this.props.notes; }
  get createdBy(): string { return this.props.createdBy; }
  get recurrenceRule(): RecurrenceRule | null { return this.props.recurrenceRule; }
  get refundWindowHours(): number { return this.props.refundWindowHours; }

  static create(props: Omit<ClassProps, 'isActive' | 'refundWindowHours'> & { refundWindowHours?: number }): Class {
    return new Class({
      ...props,
      isActive: true,
      refundWindowHours: props.refundWindowHours ?? 2,
    });
  }

  static reconstitute(id: string, props: ClassProps, createdAt: Date, updatedAt: Date): Class {
    return new Class(props, id, createdAt, updatedAt);
  }

  update(changes: Partial<Omit<ClassProps, 'createdBy'>>): Class {
    return new Class(
      { ...this.props, ...changes },
      this.id,
      this.createdAt,
      new Date(),
    );
  }
}
