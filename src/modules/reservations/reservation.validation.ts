import { z } from 'zod';

export const createReservationSchema = z.object({
  fieldId: z.number(),
  startDatetime: z.string().datetime(),
  endDatetime: z.string().datetime(),
});

export const availabilityQuerySchema = z.object({
  fieldId: z.string().optional(),
  complexId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be in YYYY-MM-DD format'),
});
