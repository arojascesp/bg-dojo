import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    name: z.string().min(1).max(255),
    password: z.string().min(8).max(128),
    role: z.enum(['ADMIN', 'INSTRUCTOR', 'MEMBER']).default('MEMBER'),
    membershipTierId: z.string().uuid().optional(),
  }),
});

export const getUserByEmailSchema = z.object({
  params: z.object({
    email: z.string().email(),
  }),
});

export const listUsersQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type GetUserByEmailInput = z.infer<typeof getUserByEmailSchema>;
export type ListUsersQueryInput = z.infer<typeof listUsersQuerySchema>;
