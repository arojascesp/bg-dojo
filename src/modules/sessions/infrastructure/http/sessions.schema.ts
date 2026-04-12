import { z } from 'zod';

export const generateSessionsSchema = z.object({
  body: z.object({
    classId: z.string().uuid().optional(),
    disciplineId: z.string().uuid().optional(),
    fromDate: z.string().datetime(),
    toDate: z.string().datetime(),
  }),
});

export const listSessionsQuerySchema = z.object({
  query: z.object({
    classId: z.string().uuid().optional(),
    fromDate: z.string().datetime().optional(),
    toDate: z.string().datetime().optional(),
  }),
});

export type GenerateSessionsInput = z.infer<typeof generateSessionsSchema>;
