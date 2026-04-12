import { Request, Response, NextFunction } from 'express';
import { LoginUseCase } from '../../application/use-cases/login.usecase.js';
import { LoginInput } from './auth.schema.js';

export class AuthController {
  constructor(private readonly loginUC: LoginUseCase) {}

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { body } = req as unknown as LoginInput;
      const result = await this.loginUC.execute(body);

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
