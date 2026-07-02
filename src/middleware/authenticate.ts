import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../shared/helpers/jwt';
import { UnauthorizedError } from '../shared/errors';

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('No token provided');
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      userId: payload.userId,
      roleId: payload.roleId,
    };
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
