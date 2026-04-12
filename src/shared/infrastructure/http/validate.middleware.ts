import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

interface ParsedRequest {
  body?: Record<string, unknown>;
  params?: Record<string, string>;
  query?: Record<string, unknown>;
}

export const validate = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      next(result.error);
      return;
    }

    const parsed = result.data as ParsedRequest;

    // Assign parsed values back so defaults and coercion take effect
    if (parsed.body) req.body = parsed.body;
    if (parsed.params) Object.assign(req.params, parsed.params);
    if (parsed.query) Object.defineProperty(req, 'query', { value: parsed.query, enumerable: true, configurable: true, writable: true });

    next();
  };
