import { RowDataPacket } from 'mysql2';
import { Class, RecurrenceRule } from '../../domain/class.entity.js';
import { ClassType, RecurrenceFrequency, DayOfWeek } from '../../domain/class.types.js';

interface ClassRow extends RowDataPacket {
  id: string;
  title: string;
  discipline_id: string;
  instructor_id: string;
  capacity: number;
  min_membership_tier_id: string | null;
  class_type: string;
  is_active: number;
  location: string | null;
  notes: string | null;
  created_by: string;
  created_at: Date;
  updated_at: Date;
  // Recurrence rule fields (from join)
  rule_id: string | null;
  frequency: string | null;
  days_of_week: string | null; // JSON string from DB
  start_date: Date | null;
  end_date: Date | null;
  duration: string | null;
}

export { ClassRow };

export class ClassMapper {
  static toDomain(row: ClassRow): Class {
    let recurrence: RecurrenceRule | null = null;

    if (row.rule_id) {
<<<<<<< HEAD
      const daysOfWeek = row.days_of_week ? JSON.parse(row.days_of_week) as DayOfWeek[] : [];
=======
      // MySQL returns JSON columns as already-parsed objects in some drivers,
      // but as strings in others — handle both cases safely.
      const rawDays = typeof row.days_of_week === 'string'
        ? (JSON.parse(row.days_of_week) as DayOfWeek[])
        : (row.days_of_week as unknown as DayOfWeek[]);

>>>>>>> cf7ec34 (Add update class endpoint)
      recurrence = RecurrenceRule.reconstitute(
        row.rule_id,
        {
          frequency: row.frequency as RecurrenceFrequency,
<<<<<<< HEAD
          daysOfWeek,
          startTime: row.start_time ?? '00:00',
          durationMinutes: row.duration_minutes ?? 60,
=======
          daysOfWeek: rawDays,
>>>>>>> cf7ec34 (Add update class endpoint)
          startDate: row.start_date!,
          endDate: row.end_date,
          duration: row.duration ?? '',
        },
        row.created_at,
        row.created_at,
      );
    }

    return Class.reconstitute(
      row.id,
      {
        title: row.title,
        disciplineId: row.discipline_id,
        instructorId: row.instructor_id,
        capacity: row.capacity,
        minMembershipTierId: row.min_membership_tier_id,
        classType: row.class_type as ClassType,
        isActive: row.is_active === 1,
        location: row.location,
        notes: row.notes,
        createdBy: row.created_by,
        recurrenceRule: recurrence,
        refundWindowHours: 2,
      },
      row.created_at,
      row.updated_at,
    );
  }
}
