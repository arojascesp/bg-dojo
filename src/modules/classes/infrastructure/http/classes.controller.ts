import { Request, Response, NextFunction } from 'express';
import { ClassesService } from '../../application/classes.service.js';
import { CreateClassInput } from './classes.schema.js';

export class ClassesController {
  constructor(private readonly service: ClassesService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as CreateClassInput;
      const createdBy = req.user!.id; // Current admin ID

			console.log({ body });

      const result = await this.service.create({
        ...body,
        createdBy,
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

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { disciplineId, instructorId, activeOnly } = req.query as any;
      const result = await this.service.findAll({ disciplineId, instructorId, activeOnly });

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };
}
