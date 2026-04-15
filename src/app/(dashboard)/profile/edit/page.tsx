'use client';

import { useRouter } from 'next/navigation';
import { ProfileForm } from '@/components/forms/profile-form';
import { ProfileFormData } from '@/lib/validations/profile';

export default function EditProfilePage() {
  const router = useRouter();

  const handleSubmit = async (data: ProfileFormData) => {
    const response = await fetch('/api/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Nie udało się zapisać profilu');
    }

    router.push('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Edytuj profil</h1>
      <ProfileForm onSubmit={handleSubmit} />
    </div>
  );
}
