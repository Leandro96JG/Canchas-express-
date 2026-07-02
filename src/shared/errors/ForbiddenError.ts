import { AppError } from './AppError';
import { HttpStatus } from '../constants/httpStatus';

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, HttpStatus.FORBIDDEN);
  }
}
