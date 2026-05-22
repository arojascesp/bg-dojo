import { z } from 'zod';
import { ClassType, RecurrenceFrequency, DayOfWeek } from '../../domain/class.types.js';

const recurrenceSchema = z.object({
  frequency: z.nativeEnum(RecurrenceFrequency),
  daysOfWeek: z.array(z.nativeEnum(DayOfWeek)).min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  duration: z.string().min(1),
});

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
    recurrence: recurrenceSchema.optional(),
  }),
});

export const updateClassSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    disciplineId: z.string().uuid().optional(),
    instructorId: z.string().uuid().optional(),
    capacity: z.number().int().min(1).optional(),
    minMembershipTierId: z.string().uuid().nullable().optional(),
    classType: z.nativeEnum(ClassType).optional(),
    isActive: z.boolean().optional(),
    location: z.string().max(255).nullable().optional(),
    notes: z.string().nullable().optional(),
    recurrence: recurrenceSchema.nullable().optional(),
  }),
});

export const getClassParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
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
export type UpdateClassInput = z.infer<typeof updateClassSchema>;
