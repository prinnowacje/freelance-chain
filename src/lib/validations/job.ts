import { z } from 'zod';

export const milestoneSchema = z.object({
  title: z.string().min(3, 'Tytuł etapu min. 3 znaki').max(100),
  amountUsdc: z.number().min(1, 'Min. 1 USDC').max(100000, 'Max. 100,000 USDC'),
});

export const jobSchema = z.object({
  title: z.string().min(10, 'Tytuł min. 10 znaków').max(100, 'Tytuł max. 100 znaków'),
  description: z.string().min(50, 'Opis min. 50 znaków').max(5000, 'Opis max. 5000 znaków'),
  category: z.enum([
    'design',
    'development',
    'writing',
    'marketing',
    'video',
    'audio',
    'other',
  ]),
  budgetUsdc: z.number().min(10, 'Min. budżet 10 USDC').max(100000, 'Max. budżet 100,000 USDC'),
  deadlineDays: z.number().min(1, 'Min. 1 dzień').max(365, 'Max. 365 dni'),
  milestones: z.array(milestoneSchema).min(1, 'Min. 1 etap').max(10, 'Max. 10 etapów'),
}).refine((data) => {
  const totalMilestones = data.milestones.reduce((sum, m) => sum + m.amountUsdc, 0);
  return totalMilestones === data.budgetUsdc;
}, {
  message: 'Suma etapów musi równać się budżetowi',
  path: ['milestones'],
});

export type JobFormData = z.infer<typeof jobSchema>;
export type MilestoneFormData = z.infer<typeof milestoneSchema>;

export const jobCategories = [
  { value: 'design', label: 'Design / Grafika' },
  { value: 'development', label: 'Programowanie' },
  { value: 'writing', label: 'Copywriting' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'video', label: 'Wideo / Animacja' },
  { value: 'audio', label: 'Audio / Muzyka' },
  { value: 'other', label: 'Inne' },
] as const;
