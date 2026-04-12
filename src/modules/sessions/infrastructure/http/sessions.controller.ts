import { Request, Response, NextFunction } from 'express';
import { SessionGeneratorService } from '../../application/session-generator.service.js';
import { GenerateSessionsInput } from './sessions.schema.js';
import { ISessionRepository } from '../../domain/session.repository.js';
import { parseISO } from 'date-fns';

export class SessionsController {
  constructor(
    private readonly generator: SessionGeneratorService,
    private readonly repo: ISessionRepository,
  ) {}

  generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as GenerateSessionsInput;
      const count = await this.generator.generate(body);

      res.status(201).json({
        message: `Successfully generated ${count} sessions`,
        data: { count }
      });
    } catch (error) {
      next(error);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { classId, fromDate, toDate } = req.query as any;
      
      const sessions = await this.repo.findAll({
        classId,
        fromDate: fromDate ? parseISO(fromDate) : undefined,
        toDate: toDate ? parseISO(toDate) : undefined,
      });

      res.status(200).json({ data: sessions });
    } catch (error) {
      next(error);
    }
  };
}
