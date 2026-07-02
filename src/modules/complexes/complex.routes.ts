import { Router } from 'express';
import * as complexController from './complex.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { createComplexSchema, updateComplexSchema, businessHourSchema, scheduleExceptionSchema } from './complex.validation';
import { z } from 'zod';

const router = Router();

const amenitySchema = z.object({ amenityIds: z.array(z.number()) });
const employeeSchema = z.object({
  userId: z.number(),
  complexRole: z.enum(['OWNER', 'ADMIN', 'STAFF']),
});
const hoursBulkSchema = z.object({ hours: z.array(businessHourSchema) });

/**
 * @swagger
 * /api/complexes:
 *   get:
 *     tags: [Complexes]
 *     summary: List sports complexes
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: ownerId
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Complexes list
 */
router.get('/', complexController.list);

/**
 * @swagger
 * /api/complexes/{id}:
 *   get:
 *     tags: [Complexes]
 *     summary: Get complex by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Complex details
 */
router.get('/:id', complexController.getById);

/**
 * @swagger
 * /api/complexes:
 *   post:
 *     tags: [Complexes]
 *     summary: Create a sports complex
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               address: { type: string }
 *               phone: { type: string }
 *               email: { type: string }
 *               latitude: { type: number }
 *               longitude: { type: number }
 *               reservationPercentageRequired: { type: number }
 *     responses:
 *       201:
 *         description: Complex created
 */
router.post('/', authenticate, validate(createComplexSchema), complexController.create);

router.put('/:id', authenticate, validate(updateComplexSchema), complexController.update);
router.delete('/:id', authenticate, complexController.remove);

// Business hours
router.put('/:id/business-hours', authenticate, validate(hoursBulkSchema), complexController.setHours);
router.get('/:id/business-hours', complexController.getHours);

// Schedule exceptions
router.post('/:id/exceptions', authenticate, validate(scheduleExceptionSchema), complexController.addException);
router.get('/:id/exceptions', complexController.getExceptions);
router.delete('/:id/exceptions/:exceptionId', authenticate, complexController.removeException);

// Amenities
router.put('/:id/amenities', authenticate, validate(amenitySchema), complexController.setAmenities);

// Employees
router.post('/:id/employees', authenticate, validate(employeeSchema), complexController.addEmployee);
router.delete('/:id/employees/:userId', authenticate, complexController.removeEmployee);

export default router;
