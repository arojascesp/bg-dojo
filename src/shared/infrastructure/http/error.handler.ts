import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

const DOMAIN_ERROR_MAP: Record<string, number> = {
  UserNotFoundError: 404,
  DuplicateEmailError: 409,
  InsufficientMembershipError: 403,
  SessionFullError: 409,
  EnrollmentNotFoundError: 404,
  MembershipTierNotFoundError: 404,
  DuplicateMembershipTierNameError: 409,
  DisciplineNotFoundError: 404,
  DuplicateDisciplineNameError: 409,
  ClassNotFoundError: 404,
  InvalidInstructorRoleError: 403,
  InactiveDisciplineError: 400,
  MembershipTierInUseError: 409,
  DisciplineInUseError: 409,
  // add new domain errors here as modules grow
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Known domain errors
  const statusCode = DOMAIN_ERROR_MAP[err.name];
  if (statusCode) {
    res.status(statusCode).json({ error: err.message });
    return;
  }

  // Unknown errors — never leak stack traces
  console.error('[UNHANDLED ERROR]', err);
  res.status(500).json({ error: 'Internal server error' });
};
