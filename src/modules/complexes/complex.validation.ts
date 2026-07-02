import { z } from 'zod';

export const createComplexSchema = z.object({
  name: z.string().min(2).max(150),
  description: z.string().optional(),
  address: z.string().max(255).optional(),
  phone: z.string().max(30).optional(),
  email: z.string().email().max(150).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  reservationPercentageRequired: z.number().min(0).max(100).optional(),
});

export const updateComplexSchema = createComplexSchema.partial();

export const businessHourSchema = z.object({
  dayOfWeek: z.number().int().min(1).max(7),
  openTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, 'Must be in HH:MM:SS format'),
  closeTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, 'Must be in HH:MM:SS format'),
});

export const scheduleExceptionSchema = z.object({
  fieldId: z.number().optional(),
  startDatetime: z.string().datetime(),
  endDatetime: z.string().datetime(),
  reason: z.string().max(255).optional(),
});
