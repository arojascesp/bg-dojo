import { Request, Response, NextFunction } from 'express';
import { MembershipTiersService } from '../../application/membership-tiers.service.js';
import { CreateMembershipTierInput, UpdateMembershipTierInput } from './membership-tiers.schema.js';

export class MembershipTiersController {
  constructor(private readonly service: MembershipTiersService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as CreateMembershipTierInput;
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

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { body } = req as unknown as UpdateMembershipTierInput;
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
}
