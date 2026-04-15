'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileSchema, ProfileFormData } from '@/lib/validations/profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface ProfileFormProps {
  initialData?: Partial<ProfileFormData>;
  onSubmit: (data: ProfileFormData) => Promise<void>;
}

export function ProfileForm({ initialData, onSubmit }: ProfileFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialData?.name || '',
      bio: initialData?.bio || '',
      role: initialData?.role || 'both',
      skills: initialData?.skills || [],
      portfolioUrls: initialData?.portfolioUrls || [],
    },
  });

  const skills = watch('skills') || [];
  const portfolioUrls = watch('portfolioUrls') || [];

  const addSkill = () => {
    if (skillInput.trim() && skills.length < 10) {
      setValue('skills', [...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (index: number) => {
    setValue('skills', skills.filter((_, i) => i !== index));
  };

  const addPortfolioUrl = () => {
    if (portfolioUrls.length < 5) {
      setValue('portfolioUrls', [...portfolioUrls, '']);
    }
  };

  const removePortfolioUrl = (index: number) => {
    setValue('portfolioUrls', portfolioUrls.filter((_, i) => i !== index));
  };

  const handleFormSubmit = async (data: ProfileFormData) => {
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
          <CardTitle>Podstawowe informacje</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              Imię i nazwisko
            </label>
            <Input {...register('name')} placeholder="Jan Kowalski" error={errors.name?.message} />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              O mnie
            </label>
            <textarea
              {...register('bio')}
              placeholder="Opisz siebie i swoje doświadczenie..."
              className="flex w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-primary placeholder:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 min-h-[100px]"
            />
            {errors.bio && <p className="mt-1 text-sm text-red-500">{errors.bio.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              Rola
            </label>
            <select
              {...register('role')}
              className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="freelancer">Freelancer</option>
              <option value="client">Zleceniodawca</option>
              <option value="both">Oba</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Umiejętności</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="np. React, TypeScript..."
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            />
            <Button type="button" variant="secondary" onClick={addSkill}>
              Dodaj
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  className="hover:text-red-500"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          {errors.skills && <p className="text-sm text-red-500">{errors.skills.message}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Portfolio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {portfolioUrls.map((_, index) => (
            <div key={index} className="flex gap-2">
              <Input
                {...register(`portfolioUrls.${index}`)}
                placeholder="https://..."
                error={errors.portfolioUrls?.[index]?.message}
              />
              <Button type="button" variant="ghost" onClick={() => removePortfolioUrl(index)}>
                ×
              </Button>
            </div>
          ))}
          {portfolioUrls.length < 5 && (
            <Button type="button" variant="secondary" onClick={addPortfolioUrl}>
              + Dodaj link
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Zapisywanie...' : 'Zapisz profil'}
        </Button>
      </div>
    </form>
  );
}
