import { Router } from 'express';
import * as reservationController from './reservation.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { createReservationSchema, availabilityQuerySchema } from './reservation.validation';

const router = Router();

/**
 * @swagger
 * /api/reservations:
 *   post:
 *     tags: [Reservations]
 *     summary: Create a reservation
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fieldId, startDatetime, endDatetime]
 *             properties:
 *               fieldId: { type: integer }
 *               startDatetime: { type: string, format: date-time }
 *               endDatetime: { type: string, format: date-time }
 *     responses:
 *       201:
 *         description: Reservation created
 */
router.post('/', authenticate, validate(createReservationSchema), reservationController.create);

/**
 * @swagger
 * /api/reservations/mine:
 *   get:
 *     tags: [Reservations]
 *     summary: Get my reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: My reservations
 */
router.get('/mine', authenticate, reservationController.getMyReservations);

/**
 * @swagger
 * /api/reservations/availability:
 *   get:
 *     tags: [Reservations]
 *     summary: Check field availability
 *     parameters:
 *       - in: query
 *         name: fieldId
 *         required: true
 *         schema: { type: integer }
 *       - in: query
 *         name: date
 *         required: true
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Availability info
 */
router.get('/availability', validate(availabilityQuerySchema, 'query'), reservationController.checkAvailability);

/**
 * @swagger
 * /api/reservations/{id}:
 *   get:
 *     tags: [Reservations]
 *     summary: Get reservation by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Reservation details
 */
router.get('/:id', authenticate, reservationController.getById);

/**
 * @swagger
 * /api/reservations/{id}/cancel:
 *   post:
 *     tags: [Reservations]
 *     summary: Cancel a reservation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Reservation cancelled
 */
router.post('/:id/cancel', authenticate, reservationController.cancel);

/**
 * @swagger
 * /api/complexes/{complexId}/reservations:
 *   get:
 *     tags: [Reservations]
 *     summary: Get complex reservations (for owners/staff)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: complexId
 *         required: true
 *         schema: { type: integer }
 *       - in: query
 *         name: date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Complex reservations
 */
router.get('/complex/:complexId', authenticate, reservationController.getComplexReservations);

export default router;
