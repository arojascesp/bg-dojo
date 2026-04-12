import { z } from 'zod';

export const createDisciplineSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(100),
    description: z.string().max(1000).optional(),
    tierId: z.string().uuid('Invalid tier ID').optional(),
  }),
});

export type CreateDisciplineInput = z.infer<typeof createDisciplineSchema>;

export const updateDisciplineSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid discipline ID'),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(1000).nullable().optional(),
    tierId: z.string().uuid('Invalid tier ID').nullable().optional(),
    isActive: z.boolean().optional(),
  }),
});

export type UpdateDisciplineInput = z.infer<typeof updateDisciplineSchema>;
