import { Op } from 'sequelize';
import { Reservation } from './reservation.model';
import { ReservationStatus } from './reservationStatus.model';
import { Field } from '../fields/field.model';
import { SportsComplex } from '../complexes/complex.model';
import { User } from '../users/user.model';
import { Payment } from '../payments/payment.model';
import { NotFoundError, ConflictError } from '../../shared/errors';
import { getPaginationParams, getPaginationMeta } from '../../shared/helpers/pagination';

const RESERVATION_STATUS = {
  PENDING: 1,
  CONFIRMED: 2,
  CANCELLED: 3,
  COMPLETED: 4,
};

export async function createReservation(userId: number, data: { fieldId: number; startDatetime: string; endDatetime: string }) {
  const field = await Field.findByPk(data.fieldId, {
    include: [{ model: SportsComplex, as: 'complex' }],
  });

  if (!field) throw new NotFoundError('Field not found');
  if (field.status !== 'AVAILABLE') throw new ConflictError('Field is not available');

  const startDate = new Date(data.startDatetime);
  const endDate = new Date(data.endDatetime);

  if (endDate <= startDate) {
    throw new ConflictError('End time must be after start time');
  }

  const hours = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
  const totalAmount = Number(field.pricePerHour) * hours;

  const complex = (field as any).complex as SportsComplex;
  const percentageRequired = Number(complex.reservationPercentageRequired);
  const requiredPayment = (totalAmount * percentageRequired) / 100;

  const overlapping = await Reservation.findOne({
    where: {
      fieldId: data.fieldId,
      statusId: { [Op.notIn]: [RESERVATION_STATUS.CANCELLED] },
      [Op.or]: [
        {
          startDatetime: { [Op.lt]: endDate },
          endDatetime: { [Op.gt]: startDate },
        },
      ],
    },
  });

  if (overlapping) {
    throw new ConflictError('Field is already reserved for this time slot');
  }

  const reservation = await Reservation.create({
    userId,
    fieldId: data.fieldId,
    statusId: RESERVATION_STATUS.PENDING,
    startDatetime: startDate,
    endDatetime: endDate,
    totalAmount,
    paidAmount: 0,
    remainingAmount: totalAmount,
  });

  return {
    ...reservation.toJSON(),
    requiredPayment,
  };
}

export async function getUserReservations(userId: number, page?: string, limit?: string) {
  const pagination = getPaginationParams(page, limit);

  const { rows, count } = await Reservation.findAndCountAll({
    where: { userId },
    include: [
      { model: Field, as: 'field', attributes: ['id', 'name', 'price_per_hour'] },
      { model: ReservationStatus, as: 'status', attributes: ['id', 'name'] },
    ],
    limit: pagination.limit,
    offset: pagination.offset,
    order: [['startDatetime', 'DESC']],
  });

  return {
    items: rows,
    pagination: getPaginationMeta(count, pagination),
  };
}

export async function getComplexReservations(complexId: number, page?: string, limit?: string, date?: string) {
  const pagination = getPaginationParams(page, limit);
  const where: any = {};
  (where as any)['$field.complex_id$'] = complexId;
  if (date) {
    const dayStart = new Date(date);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    where.startDatetime = { [Op.gte]: dayStart, [Op.lt]: dayEnd };
  }

  const { rows, count } = await Reservation.findAndCountAll({
    where,
    include: [
      {
        model: Field, as: 'field',
        where: { complexId },
        attributes: ['id', 'name'],
      },
      { model: ReservationStatus, as: 'status', attributes: ['id', 'name'] },
      { model: User, as: 'user', attributes: ['id', 'name', 'lastname', 'email'] },
    ],
    limit: pagination.limit,
    offset: pagination.offset,
    order: [['startDatetime', 'DESC']],
  });

  return {
    items: rows,
    pagination: getPaginationMeta(count, pagination),
  };
}

export async function cancelReservation(id: number, userId: number) {
  const reservation = await Reservation.findByPk(id);
  if (!reservation) throw new NotFoundError('Reservation not found');
  if (reservation.userId !== userId) throw new NotFoundError('Reservation not found');
  if (reservation.statusId === RESERVATION_STATUS.CANCELLED) throw new ConflictError('Reservation already cancelled');

  await reservation.update({ statusId: RESERVATION_STATUS.CANCELLED });
  return reservation;
}

export async function getReservationById(id: number) {
  const reservation = await Reservation.findByPk(id, {
    include: [
      { model: Field, as: 'field', include: [{ model: SportsComplex, as: 'complex' }] },
      { model: ReservationStatus, as: 'status' },
      { model: Payment, as: 'payments' },
    ],
  });

  if (!reservation) throw new NotFoundError('Reservation not found');
  return reservation;
}

export async function checkAvailability(fieldId: number, date: string) {
  const dayStart = new Date(date);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const reservations = await Reservation.findAll({
    where: {
      fieldId,
      statusId: { [Op.notIn]: [RESERVATION_STATUS.CANCELLED] },
      [Op.or]: [
        {
          startDatetime: { [Op.lt]: dayEnd },
          endDatetime: { [Op.gt]: dayStart },
        },
      ],
    },
    attributes: ['startDatetime', 'endDatetime'],
  });

  return {
    fieldId,
    date,
    bookedSlots: reservations,
  };
}
