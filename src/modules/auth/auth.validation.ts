import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  lastname: z.string().min(2).max(100),
  email: z.string().email().max(150),
  password: z.string().min(6).max(255),
  phone: z.string().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});
