'use client';

import { useRouter } from 'next/navigation';
import { JobForm } from '@/components/forms/job-form';
import { JobFormData } from '@/lib/validations/job';

export default function NewJobPage() {
  const router = useRouter();

  const handleSubmit = async (data: JobFormData) => {
    const response = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Nie udało się opublikować zlecenia');
    }

    const result = await response.json() as { job: { id: string } };
    router.push(`/jobs/${result.job.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Nowe zlecenie</h1>
      <JobForm onSubmit={handleSubmit} />
    </div>
  );
}
