import { z } from 'zod';
import { ClassType, RecurrenceFrequency, DayOfWeek } from '../../domain/class.types.js';

export const createClassSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(255),
    disciplineId: z.string().uuid(),
    instructorId: z.string().uuid(),
    capacity: z.number().int().min(1),
    minMembershipTierId: z.string().uuid().nullable().optional(),
    classType: z.nativeEnum(ClassType).optional(),
    location: z.string().max(255).optional(),
    notes: z.string().optional(),
    recurrence: z.object({
      frequency: z.nativeEnum(RecurrenceFrequency),
      daysOfWeek: z.array(z.nativeEnum(DayOfWeek)).min(1),
      startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Hora inválida (HH:mm)'),
      durationMinutes: z.number().int().min(1),
      startDate: z.string().datetime(),
      endDate: z.string().datetime().optional(),
    }).optional(),
  }),
});

export const listClassesQuerySchema = z.object({
  query: z.object({
    disciplineId: z.string().uuid().optional(),
    instructorId: z.string().uuid().optional(),
    activeOnly: z.coerce.boolean().optional(),
  }),
});

export type CreateClassInput = z.infer<typeof createClassSchema>;
