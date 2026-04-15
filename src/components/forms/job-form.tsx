'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { jobSchema, JobFormData, jobCategories } from '@/lib/validations/job';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface JobFormProps {
  onSubmit: (data: JobFormData) => Promise<void>;
}

export function JobForm({ onSubmit }: JobFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'other',
      budgetUsdc: 100,
      deadlineDays: 14,
      milestones: [{ title: 'Projekt', amountUsdc: 100 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'milestones',
  });

  const budgetUsdc = watch('budgetUsdc');
  const milestones = watch('milestones');
  const totalMilestones = milestones?.reduce((sum, m) => sum + (m.amountUsdc || 0), 0) || 0;

  const handleFormSubmit = async (data: JobFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Szczegóły zlecenia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              Tytuł zlecenia
            </label>
            <Input
              {...register('title')}
              placeholder="np. Projekt logo dla startupu"
              error={errors.title?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              Opis
            </label>
            <textarea
              {...register('description')}
              placeholder="Opisz szczegółowo czego oczekujesz..."
              className="flex w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-primary placeholder:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 min-h-[150px]"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              Kategoria
            </label>
            <select
              {...register('category')}
              className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {jobCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary mb-1">
                Budżet (USDC)
              </label>
              <Input
                type="number"
                {...register('budgetUsdc', { valueAsNumber: true })}
                error={errors.budgetUsdc?.message}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-1">
                Deadline (dni)
              </label>
              <Input
                type="number"
                {...register('deadlineDays', { valueAsNumber: true })}
                error={errors.deadlineDays?.message}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Kamienie milowe</span>
            <span className={`text-sm font-normal ${totalMilestones === budgetUsdc ? 'text-green-500' : 'text-red-500'}`}>
              {totalMilestones} / {budgetUsdc} USDC
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-4 items-start">
              <div className="flex-1">
                <Input
                  {...register(`milestones.${index}.title`)}
                  placeholder="Nazwa etapu"
                  error={errors.milestones?.[index]?.title?.message}
                />
              </div>
              <div className="w-32">
                <Input
                  type="number"
                  {...register(`milestones.${index}.amountUsdc`, { valueAsNumber: true })}
                  placeholder="USDC"
                  error={errors.milestones?.[index]?.amountUsdc?.message}
                />
              </div>
              {fields.length > 1 && (
                <Button type="button" variant="ghost" onClick={() => remove(index)}>
                  ×
                </Button>
              )}
            </div>
          ))}

          {errors.milestones?.message && (
            <p className="text-sm text-red-500">{errors.milestones.message}</p>
          )}

          {fields.length < 10 && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => append({ title: '', amountUsdc: 0 })}
            >
              + Dodaj etap
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="submit" disabled={isSubmitting || totalMilestones !== budgetUsdc}>
          {isSubmitting ? 'Publikowanie...' : 'Opublikuj zlecenie'}
        </Button>
      </div>
    </form>
  );
}
