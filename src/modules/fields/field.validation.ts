import { z } from 'zod';

export const createFieldSchema = z.object({
  fieldTypeId: z.number(),
  name: z.string().min(1).max(100),
  description: z.string().max(255).optional(),
  pricePerHour: z.number().min(0),
  status: z.enum(['AVAILABLE', 'MAINTENANCE', 'DISABLED']).optional(),
});

export const updateFieldSchema = createFieldSchema.partial();

export const pricingRuleSchema = z.object({
  dayOfWeek: z.number().int().min(1).max(7).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  pricePerHour: z.number().min(0),
});
