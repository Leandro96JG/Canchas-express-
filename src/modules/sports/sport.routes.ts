import { Router } from 'express';
import * as sportController from './sport.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { z } from 'zod';
import { ROLES } from '../../shared/constants/roles';

const router = Router();

const nameSchema = z.object({ name: z.string().min(1).max(100) });

/**
 * @swagger
 * /api/sports:
 *   get:
 *     tags: [Sports]
 *     summary: List all sports
 *     responses:
 *       200:
 *         description: Sports list
 */
router.get('/', sportController.list);

/**
 * @swagger
 * /api/sports/{id}:
 *   get:
 *     tags: [Sports]
 *     summary: Get sport by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Sport data
 */
router.get('/:id', sportController.getById);

/**
 * @swagger
 * /api/sports:
 *   post:
 *     tags: [Sports]
 *     summary: Create sport (SuperAdmin)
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
 *     responses:
 *       201:
 *         description: Sport created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN), validate(nameSchema), sportController.create);

router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), validate(nameSchema), sportController.update);
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), sportController.remove);

/**
 * @swagger
 * /api/sports/{sportId}/field-types:
 *   post:
 *     tags: [Sports]
 *     summary: Create field type for a sport
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sportId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *     responses:
 *       201:
 *         description: Field type created
 */
router.post('/:sportId/field-types', authenticate, authorize(ROLES.SUPER_ADMIN), validate(nameSchema), sportController.createFieldType);

router.put('/field-types/:id', authenticate, authorize(ROLES.SUPER_ADMIN), validate(nameSchema), sportController.updateFieldType);
router.delete('/field-types/:id', authenticate, authorize(ROLES.SUPER_ADMIN), sportController.removeFieldType);

export default router;
