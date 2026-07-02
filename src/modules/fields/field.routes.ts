import { Router } from 'express';
import * as fieldController from './field.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { createFieldSchema, updateFieldSchema, pricingRuleSchema } from './field.validation';
import { z } from 'zod';

const router = Router();

const pricingBulkSchema = z.object({ rules: z.array(pricingRuleSchema) });

/**
 * @swagger
 * /api/fields:
 *   get:
 *     tags: [Fields]
 *     summary: List fields
 *     parameters:
 *       - in: query
 *         name: complexId
 *         schema: { type: integer }
 *         description: Filter by complex
 *     responses:
 *       200:
 *         description: Fields list
 */
router.get('/', fieldController.list);

/**
 * @swagger
 * /api/fields/{id}:
 *   get:
 *     tags: [Fields]
 *     summary: Get field by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Field details
 */
router.get('/:id', fieldController.getById);

/**
 * @swagger
 * /api/complexes/{complexId}/fields:
 *   post:
 *     tags: [Fields]
 *     summary: Create field in a complex
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: complexId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fieldTypeId, name, pricePerHour]
 *             properties:
 *               fieldTypeId: { type: integer }
 *               name: { type: string }
 *               description: { type: string }
 *               pricePerHour: { type: number }
 *               status: { type: string, enum: [AVAILABLE, MAINTENANCE, DISABLED] }
 *     responses:
 *       201:
 *         description: Field created
 */
router.post('/complexes/:complexId/fields', authenticate, validate(createFieldSchema), fieldController.create);

router.put('/:id', authenticate, validate(updateFieldSchema), fieldController.update);
router.delete('/:id', authenticate, fieldController.remove);

// Pricing rules
router.put('/:id/pricing', authenticate, validate(pricingBulkSchema), fieldController.setPricing);
router.get('/:id/pricing', fieldController.getPricing);

export default router;
