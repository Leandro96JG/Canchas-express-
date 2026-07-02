import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../shared/errors';

export function authorize(...allowedRoleIds: number[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Not authenticated');
    }

    if (!allowedRoleIds.includes(req.user.roleId)) {
      throw new ForbiddenError('Insufficient permissions');
    }

    next();
  };
}
