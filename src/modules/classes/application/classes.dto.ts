import { ClassType, RecurrenceFrequency, DayOfWeek } from '../domain/class.types.js';

export interface RecurrenceRuleDto {
  frequency: RecurrenceFrequency;
  daysOfWeek: DayOfWeek[];
  startDate: string;
  endDate?: string;
  duration: string;
}

export interface CreateClassDto {
  title: string;
  disciplineId: string;
  instructorId: string;
  capacity: number;
  minMembershipTierId?: string | null;
  classType?: ClassType;
  location?: string;
  notes?: string;
  createdBy: string;
  recurrence?: RecurrenceRuleDto;
}

export interface UpdateClassDto {
  title?: string;
  disciplineId?: string;
  instructorId?: string;
  capacity?: number;
  minMembershipTierId?: string | null;
  classType?: ClassType;
  isActive?: boolean;
  location?: string | null;
  notes?: string | null;
  recurrence?: RecurrenceRuleDto | null;
}

export interface ClassResponseDto {
  id: string;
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
  recurrence: RecurrenceRuleDto | null;
  createdAt: string;
  updatedAt: string;
}
