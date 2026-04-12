import { z } from 'zod';

export const enrollUserSchema = z.object({
  body: z.object({
    sessionId: z.string().uuid(),
  }),
});

export type EnrollUserInput = z.infer<typeof enrollUserSchema>;
