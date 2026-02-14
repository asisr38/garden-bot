import type { NextFunction, Request, Response } from 'express';
import type { ZodError } from 'zod';

interface KnownError extends Error {
  statusCode?: number;
}

const isZodError = (error: unknown): error is ZodError => {
  return typeof error === 'object' && error !== null && 'issues' in error;
};

export const errorHandler = (
  error: KnownError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const logger = req.app.locals.context?.logger;

  if (isZodError(error)) {
    res.status(400).json({
      message: 'Validation failed',
      issues: error.issues,
    });
    return;
  }

  const status = error.statusCode ?? 500;
  logger?.error({ err: error }, 'request failed');
  res.status(status).json({ message: error.message || 'Internal server error' });
};
