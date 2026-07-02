import { Request, Response, NextFunction } from 'express';
import { AppError } from '../shared/errors/AppError';
import { HttpStatus } from '../shared/constants/httpStatus';
import { sendError } from '../shared/helpers/response';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.message);
    return;
  }

  console.error('Unhandled error:', err);

  sendError(
    res,
    HttpStatus.INTERNAL_SERVER_ERROR,
    'Internal server error',
  );
}
