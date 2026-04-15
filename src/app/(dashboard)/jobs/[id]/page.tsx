'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { jobCategories } from '@/lib/validations/job';
import { ReputationBadge } from '@/components/reviews';

interface Milestone {
  id: string;
  title: string;
  amountUsdc: number;
  orderIndex: number;
}

interface Job {
  id: string;
  clientId: string;
  title: string;
  description: string;
  category: string;
  budgetUsdc: number;
  deadlineDays: number;
  status: string;
  createdAt: number;
  milestones?: Milestone[];
}

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applicationSent, setApplicationSent] = useState(false);

  // Application form state
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedRate, setProposedRate] = useState('');
  const [estimatedDays, setEstimatedDays] = useState('');

  useEffect(() => {
    fetchJob();
  }, [params.id]);

  const fetchJob = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/jobs/${params.id}`);
      if (!response.ok) {
        throw new Error('Job not found');
      }
      const data = await response.json() as { job: Job };
      setJob(data.job);
    } catch (error) {
      console.error('Failed to fetch job:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (value: string) => {
    return jobCategories.find((c) => c.value === value)?.label || value;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      router.push('/login');
      return;
    }

    setApplying(true);
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: params.id,
          coverLetter,
          proposedRate: proposedRate ? parseInt(proposedRate) : undefined,
          estimatedDays: estimatedDays ? parseInt(estimatedDays) : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit application');
      }

      setApplicationSent(true);
    } catch (error) {
      console.error('Failed to apply:', error);
      alert('Nie udało się wysłać aplikacji');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-secondary">Ładowanie...</div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-8">
        <p className="text-secondary mb-4">Zlecenie nie zostało znalezione.</p>
        <Link href="/jobs">
          <Button variant="secondary">Wróć do listy zleceń</Button>
        </Link>
      </div>
    );
  }

  const isOwner = session && ((session as any).address === job.clientId || session.user?.email === job.clientId);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/jobs" className="text-sm text-secondary hover:text-accent mb-2 inline-block">
            ← Wróć do listy
          </Link>
          <h1 className="text-2xl font-bold text-primary">{job.title}</h1>
          <div className="flex gap-4 mt-2 text-sm text-secondary">
            <span className="px-2 py-1 rounded bg-slate-100">
              {getCategoryLabel(job.category)}
            </span>
            <span>Opublikowano: {formatDate(job.createdAt)}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-accent">{job.budgetUsdc} USDC</div>
          <div className="text-sm text-secondary">Deadline: {job.deadlineDays} dni</div>
          <div className={`text-xs mt-1 px-2 py-1 rounded inline-block ${
            job.status === 'open' ? 'bg-green-100 text-green-700' :
            job.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
            'bg-slate-100 text-slate-700'
          }`}>
            {job.status === 'open' ? 'Otwarte' :
             job.status === 'in_progress' ? 'W realizacji' :
             job.status === 'completed' ? 'Zakończone' : job.status}
          </div>
        </div>
      </div>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>Opis zlecenia</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-primary whitespace-pre-wrap">{job.description}</p>
        </CardContent>
      </Card>

      {/* Client info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Klient</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <span className="text-accent font-bold">K</span>
              </div>
              <div>
                <p className="font-medium text-primary">
                  {job.clientId.slice(0, 6)}...{job.clientId.slice(-4)}
                </p>
                <ReputationBadge userId={job.clientId} size="sm" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      {job.milestones && job.milestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Etapy płatności</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {job.milestones
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((milestone, index) => (
                  <div
                    key={milestone.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center font-medium">
                        {index + 1}
                      </div>
                      <span className="text-primary">{milestone.title}</span>
                    </div>
                    <span className="font-semibold text-accent">
                      {milestone.amountUsdc} USDC
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Application Form - only for non-owners and open jobs */}
      {!isOwner && job.status === 'open' && (
        <Card>
          <CardHeader>
            <CardTitle>Aplikuj na to zlecenie</CardTitle>
          </CardHeader>
          <CardContent>
            {applicationSent ? (
              <div className="text-center py-4">
                <div className="text-green-600 text-lg font-medium mb-2">
                  ✓ Aplikacja wysłana!
                </div>
                <p className="text-secondary">
                  Klient otrzymał Twoją aplikację. Oczekuj na kontakt.
                </p>
              </div>
            ) : !session ? (
              <div className="text-center py-4">
                <p className="text-secondary mb-4">
                  Zaloguj się, aby aplikować na to zlecenie.
                </p>
                <Link href="/login">
                  <Button>Zaloguj się</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1">
                    Wiadomość do klienta *
                  </label>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Przedstaw się i opisz dlaczego jesteś idealnym kandydatem..."
                    required
                    minLength={50}
                    className="flex w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-primary placeholder:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 min-h-[150px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">
                      Proponowana stawka (USDC)
                    </label>
                    <Input
                      type="number"
                      value={proposedRate}
                      onChange={(e) => setProposedRate(e.target.value)}
                      placeholder={`${job.budgetUsdc}`}
                    />
                    <p className="text-xs text-secondary mt-1">
                      Zostaw puste, aby zaakceptować budżet klienta
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">
                      Szacowany czas (dni)
                    </label>
                    <Input
                      type="number"
                      value={estimatedDays}
                      onChange={(e) => setEstimatedDays(e.target.value)}
                      placeholder={`${job.deadlineDays}`}
                    />
                    <p className="text-xs text-secondary mt-1">
                      Zostaw puste, aby zaakceptować deadline klienta
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={applying || coverLetter.length < 50}>
                    {applying ? 'Wysyłanie...' : 'Wyślij aplikację'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* Owner view */}
      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle>Twoje zlecenie</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary mb-4">
              To jest Twoje zlecenie. Wkrótce będziesz mógł tu przeglądać aplikacje.
            </p>
            <Link href="/jobs">
              <Button variant="secondary">Zarządzaj zleceniami</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
