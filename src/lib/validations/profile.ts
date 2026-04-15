import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(2, 'Imię musi mieć min. 2 znaki').max(50, 'Imię może mieć max. 50 znaków'),
  bio: z.string().max(500, 'Opis może mieć max. 500 znaków').optional(),
  role: z.enum(['client', 'freelancer', 'both']).default('both'),
  skills: z.array(z.string().min(1).max(30)).max(10, 'Max. 10 umiejętności').optional(),
  portfolioUrls: z.array(z.string().url('Nieprawidłowy URL')).max(5, 'Max. 5 linków').optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
