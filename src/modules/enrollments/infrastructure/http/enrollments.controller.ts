import { Request, Response, NextFunction } from 'express';
import { EnrollmentsService } from '../../application/enrollments.service.js';
import { EnrollUserInput } from './enrollments.schema.js';

export class EnrollmentsController {
  constructor(private readonly service: EnrollmentsService) {}

  enroll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as EnrollUserInput;
      const userId = req.user!.id; // Authenticated user

      const result = await this.service.enroll({
        userId,
        sessionId: body.sessionId,
      });

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(201).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const userId = req.user!.id;

      const result = await this.service.cancel(userId, id);

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json({ message: 'Enrollment cancelled successfully' });
    } catch (error) {
      next(error);
    }
  };
}
