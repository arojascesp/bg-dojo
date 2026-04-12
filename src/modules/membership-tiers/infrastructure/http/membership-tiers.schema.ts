import { z } from 'zod';

export const createMembershipTierSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(100),
    level: z.number().int().min(0, 'Level must be a non-negative integer'),
    description: z.string().max(500).optional(),
  }),
});

export const updateMembershipTierSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid tier ID'),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    level: z.number().int().min(0).optional(),
    description: z.string().max(500).nullable().optional(),
  }),
});

export type CreateMembershipTierInput = z.infer<typeof createMembershipTierSchema>;
export type UpdateMembershipTierInput = z.infer<typeof updateMembershipTierSchema>;
