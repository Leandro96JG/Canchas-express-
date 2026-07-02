import { Response } from 'express';

interface ApiResponse<T = unknown> {
  status: number;
  message: string;
  data: T | null;
  errors: unknown[] | null;
}

export function sendSuccess<T>(res: Response, data: T, message = 'Success', statusCode = 200): void {
  const response: ApiResponse<T> = {
    status: statusCode,
    message,
    data,
    errors: null,
  };
  res.status(statusCode).json(response);
}

export function sendError(res: Response, statusCode: number, message: string, errors: unknown[] | null = null): void {
  const response: ApiResponse = {
    status: statusCode,
    message,
    data: null,
    errors,
  };
  res.status(statusCode).json(response);
}
