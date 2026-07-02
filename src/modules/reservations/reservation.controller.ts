import { Request, Response, NextFunction } from 'express';
import * as reservationService from './reservation.service';
import { sendSuccess } from '../../shared/helpers/response';
import { HttpStatus } from '../../shared/constants/httpStatus';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reservationService.createReservation(req.user!.userId, req.body);
    sendSuccess(res, result, 'Reservation created', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function getMyReservations(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit } = req.query as any;
    const result = await reservationService.getUserReservations(req.user!.userId, page, limit);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const reservation = await reservationService.getReservationById(id);
    sendSuccess(res, reservation);
  } catch (error) {
    next(error);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const reservation = await reservationService.cancelReservation(id, req.user!.userId);
    sendSuccess(res, reservation, 'Reservation cancelled');
  } catch (error) {
    next(error);
  }
}

export async function getComplexReservations(req: Request, res: Response, next: NextFunction) {
  try {
    const complexId = parseInt(String(req.params.complexId), 10);
    const { page, limit, date } = req.query as any;
    const result = await reservationService.getComplexReservations(complexId, page, limit, date);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function checkAvailability(req: Request, res: Response, next: NextFunction) {
  try {
    const fieldId = parseInt(String(req.query.fieldId), 10);
    const date = req.query.date as string;
    const result = await reservationService.checkAvailability(fieldId, date);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}
