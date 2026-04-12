import { Request, Response, NextFunction } from 'express';
import { DisciplinesService } from '../../application/disciplines.service.js';
import { CreateDisciplineInput, UpdateDisciplineInput } from './disciplines.schema.js';

export class DisciplinesController {
  constructor(private readonly service: DisciplinesService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as CreateDisciplineInput;
      const result = await this.service.create(body);

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(201).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };

  findAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.findAll();

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { body } = req as unknown as UpdateDisciplineInput;
      const result = await this.service.update(id as string, body);

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const result = await this.service.delete(id as string);

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
