import { Router } from 'express';
import * as paymentController from './payment.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { z } from 'zod';

const router = Router();

const createPaymentSchema = z.object({
  reservationId: z.number(),
  paymentMethodId: z.number(),
  amount: z.number().positive(),
  paymentType: z.enum(['PARTIAL', 'FULL']),
});

/**
 * @swagger
 * /api/payments:
 *   post:
 *     tags: [Payments]
 *     summary: Register a payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reservationId, paymentMethodId, amount, paymentType]
 *             properties:
 *               reservationId: { type: integer }
 *               paymentMethodId: { type: integer }
 *               amount: { type: number }
 *               paymentType: { type: string, enum: [PARTIAL, FULL] }
 *     responses:
 *       201:
 *         description: Payment created
 */
router.post('/', authenticate, validate(createPaymentSchema), paymentController.create);

/**
 * @swagger
 * /api/reservations/{reservationId}/payments:
 *   get:
 *     tags: [Payments]
 *     summary: Get payments for a reservation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reservationId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Payments list
 */
router.get('/reservations/:reservationId', authenticate, paymentController.getByReservation);

export default router;
