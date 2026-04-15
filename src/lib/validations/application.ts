import { z } from 'zod';

export const applicationSchema = z.object({
  message: z.string().min(20, 'Wiadomość min. 20 znaków').max(1000, 'Wiadomość max. 1000 znaków'),
  proposedPriceUsdc: z.number().min(1, 'Min. 1 USDC').max(100000, 'Max. 100,000 USDC').optional(),
  proposedDays: z.number().min(1, 'Min. 1 dzień').max(365, 'Max. 365 dni').optional(),
});

export type ApplicationFormData = z.infer<typeof applicationSchema>;
