import { Request, Response, NextFunction } from 'express';
import { UsersService } from '../../application/users.service.js';
import { CreateUserInput, GetUserByEmailInput, ListUsersQueryInput } from './users.schema.js';

export class UsersController {
  constructor(private readonly service: UsersService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as CreateUserInput;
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

  findByEmail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { params } = req as unknown as GetUserByEmailInput;
      const result = await this.service.findByEmail(params.email);

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json({ data: result.value });
    } catch (error) {
      next(error);
    }
  };

  findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { query } = req as unknown as ListUsersQueryInput;
      const result = await this.service.findAll({ page: query.page, limit: query.limit });

      if (!result.ok) {
        next(result.error);
        return;
      }

      res.status(200).json(result.value);
    } catch (error) {
      next(error);
    }
  };
}

