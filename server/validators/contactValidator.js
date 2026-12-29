import { z } from 'zod'

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name is too short')
    .max(80, 'Name is too long'),

  email: z
    .string()
    .trim()
    .pipe(z.email('Enter a valid email')),

  budget: z
    .string()
    .trim()
    .max(50)
    .optional(),

  message: z
    .string()
    .trim()
    .min(10, 'Message is too short')
    .max(2000, 'Message is too long'),
})