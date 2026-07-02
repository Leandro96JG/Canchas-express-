import { Payment } from './payment.model';
import { PaymentMethod } from './paymentMethod.model';
import { Reservation } from '../reservations/reservation.model';
import { NotFoundError, ConflictError } from '../../shared/errors';

const RESERVATION_STATUS = {
  PENDING: 1,
  CONFIRMED: 2,
  CANCELLED: 3,
  COMPLETED: 4,
};

export async function createPayment(data: {
  reservationId: number;
  paymentMethodId: number;
  amount: number;
  paymentType: 'PARTIAL' | 'FULL';
}) {
  const reservation = await Reservation.findByPk(data.reservationId);
  if (!reservation) throw new NotFoundError('Reservation not found');
  if (reservation.statusId === RESERVATION_STATUS.CANCELLED) {
    throw new ConflictError('Cannot pay for a cancelled reservation');
  }

  if (data.amount <= 0) {
    throw new ConflictError('Amount must be greater than 0');
  }

  const newPaidAmount = Number(reservation.paidAmount) + data.amount;
  if (newPaidAmount > Number(reservation.totalAmount)) {
    throw new ConflictError('Payment exceeds total amount');
  }

  const payment = await Payment.create({
    reservationId: data.reservationId,
    paymentMethodId: data.paymentMethodId,
    amount: data.amount,
    paymentType: data.paymentType,
  });

  const newRemaining = Number(reservation.totalAmount) - newPaidAmount;
  const newStatus = newPaidAmount >= Number(reservation.totalAmount)
    ? RESERVATION_STATUS.CONFIRMED
    : reservation.statusId;

  await reservation.update({
    paidAmount: newPaidAmount,
    remainingAmount: newRemaining,
    statusId: newStatus,
  });

  return payment;
}

export async function getReservationPayments(reservationId: number) {
  return Payment.findAll({
    where: { reservationId },
    include: [{ model: PaymentMethod, as: 'paymentMethod', attributes: ['id', 'name'] }],
    order: [['payment_date', 'ASC']],
  });
}
