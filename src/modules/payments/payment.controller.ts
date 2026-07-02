import { Request, Response, NextFunction } from 'express';
import * as paymentService from './payment.service';
import { sendSuccess } from '../../shared/helpers/response';
import { HttpStatus } from '../../shared/constants/httpStatus';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const payment = await paymentService.createPayment(req.body);
    sendSuccess(res, payment, 'Payment created', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function getByReservation(req: Request, res: Response, next: NextFunction) {
  try {
    const reservationId = parseInt(String(req.params.reservationId), 10);
    const payments = await paymentService.getReservationPayments(reservationId);
    sendSuccess(res, payments);
  } catch (error) {
    next(error);
  }
}
