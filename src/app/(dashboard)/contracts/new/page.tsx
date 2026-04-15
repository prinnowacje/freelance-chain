'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Job {
  id: string;
  title: string;
  description: string;
  budgetUsdc: number;
  milestones: Array<{ title: string; amountUsdc: number }>;
}

interface Application {
  id: string;
  freelancerId: string;
  coverLetter: string;
  proposedRate?: number;
}

function NewContractContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const jobId = searchParams.get('jobId');
  const applicationId = searchParams.get('applicationId');

  const [job, setJob] = useState<Job | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState<'review' | 'confirm' | 'creating'>('review');
  const [txHash, setTxHash] = useState<string | null>(null);

  useEffect(() => {
    if (jobId) {
      fetchJobAndApplication();
    } else {
      setLoading(false);
    }
  }, [jobId, applicationId]);

  const fetchJobAndApplication = async () => {
    try {
      const jobResponse = await fetch(`/api/jobs/${jobId}`);
      if (jobResponse.ok) {
        const jobData = await jobResponse.json() as { job: Job };
        setJob(jobData.job);
      }

      if (applicationId) {
        setApplication({
          id: applicationId,
          freelancerId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
          coverLetter: 'Jestem zainteresowany tym zleceniem...',
          proposedRate: undefined,
        });
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContract = async () => {
    if (!job || !application || !session) return;

    setStep('creating');
    setCreating(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockTxHash = '0x' + Array(64).fill(0).map(() =>
        Math.floor(Math.random() * 16).toString(16)
      ).join('');

      setTxHash(mockTxHash);

      const response = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: job.id,
          freelancerId: application.freelancerId,
          totalAmount: job.budgetUsdc,
          milestones: job.milestones,
          txHash: mockTxHash,
        }),
      });

      if (response.ok) {
        const data = await response.json() as { contract: { id: string } };
        router.push(`/contracts/${data.contract.id}`);
      }
    } catch (error) {
      console.error('Failed to create contract:', error);
      setStep('review');
    } finally {
      setCreating(false);
    }
  };

  if (!session) {
    return (
      <div className="text-center py-8">
        <p className="text-secondary mb-4">Zaloguj się, aby utworzyć kontrakt.</p>
        <Link href="/login">
          <Button>Zaloguj się</Button>
        </Link>
      </div>
    );
  }

  if (!jobId || !applicationId) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-primary mb-6">Nowy kontrakt</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-secondary mb-4">
              Aby utworzyć kontrakt, wybierz zlecenie i zaakceptowaną aplikację.
            </p>
            <Link href="/jobs">
              <Button variant="secondary">Przejdź do zleceń</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          <Button variant="secondary">Wróć do zleceń</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link href={`/jobs/${jobId}`} className="text-sm text-secondary hover:text-accent mb-2 inline-block">
          ← Wróć do zlecenia
        </Link>
        <h1 className="text-2xl font-bold text-primary">Utwórz kontrakt</h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-4">
        <div className={`flex items-center gap-2 ${step === 'review' ? 'text-accent' : 'text-secondary'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            step === 'review' ? 'bg-accent text-white' : 'bg-slate-200'
          }`}>1</div>
          <span>Przegląd</span>
        </div>
        <div className="w-8 h-px bg-slate-200" />
        <div className={`flex items-center gap-2 ${step === 'confirm' ? 'text-accent' : 'text-secondary'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            step === 'confirm' ? 'bg-accent text-white' : 'bg-slate-200'
          }`}>2</div>
          <span>Potwierdzenie</span>
        </div>
        <div className="w-8 h-px bg-slate-200" />
        <div className={`flex items-center gap-2 ${step === 'creating' ? 'text-accent' : 'text-secondary'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            step === 'creating' ? 'bg-accent text-white' : 'bg-slate-200'
          }`}>3</div>
          <span>Blockchain</span>
        </div>
      </div>

      {/* Job details */}
      <Card>
        <CardHeader>
          <CardTitle>Szczegóły zlecenia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <span className="text-sm text-secondary">Tytuł:</span>
            <p className="font-medium text-primary">{job.title}</p>
          </div>
          <div>
            <span className="text-sm text-secondary">Budżet całkowity:</span>
            <p className="text-lg font-bold text-accent">{job.budgetUsdc} USDC</p>
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle>Etapy płatności (Escrow)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {job.milestones?.map((milestone, index) => (
              <div
                key={index}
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
          <p className="text-xs text-secondary mt-4">
            Środki zostaną zablokowane w smart kontrakcie i zwolnione po zatwierdzeniu każdego etapu.
          </p>
        </CardContent>
      </Card>

      {/* Freelancer */}
      {application && (
        <Card>
          <CardHeader>
            <CardTitle>Freelancer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <span className="text-accent font-bold">F</span>
              </div>
              <div>
                <p className="font-medium text-primary">
                  {application.freelancerId.slice(0, 6)}...{application.freelancerId.slice(-4)}
                </p>
                <p className="text-sm text-secondary">Polygon Amoy</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action buttons */}
      {step === 'review' && (
        <div className="flex justify-end gap-4">
          <Link href={`/jobs/${jobId}`}>
            <Button variant="secondary">Anuluj</Button>
          </Link>
          <Button onClick={() => setStep('confirm')}>
            Dalej
          </Button>
        </div>
      )}

      {step === 'confirm' && (
        <Card>
          <CardHeader>
            <CardTitle>Potwierdzenie transakcji</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm text-yellow-800">
                <strong>Uwaga:</strong> Ta operacja utworzy smart kontrakt na blockchainie Polygon Amoy.
                Będziesz musiał zatwierdzić transakcję w MetaMask.
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-secondary">Sieć:</span>
                <span className="text-primary">Polygon Amoy (Testnet)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Kwota do zablokowania:</span>
                <span className="font-bold text-accent">{job.budgetUsdc} USDC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Opłata platformy (2%):</span>
                <span className="text-primary">{(job.budgetUsdc * 0.02).toFixed(2)} USDC</span>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button variant="secondary" onClick={() => setStep('review')}>
                Wróć
              </Button>
              <Button onClick={handleCreateContract} disabled={creating}>
                {creating ? 'Tworzenie...' : 'Utwórz kontrakt'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'creating' && (
        <Card>
          <CardContent className="py-8 text-center">
            {txHash ? (
              <>
                <div className="text-green-600 text-lg font-medium mb-2">
                  ✓ Kontrakt utworzony!
                </div>
                <p className="text-secondary text-sm mb-4">
                  Hash transakcji: {txHash.slice(0, 10)}...{txHash.slice(-8)}
                </p>
                <p className="text-secondary">Przekierowuję...</p>
              </>
            ) : (
              <>
                <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-primary font-medium">Tworzenie kontraktu...</p>
                <p className="text-secondary text-sm mt-2">
                  Potwierdź transakcję w MetaMask
                </p>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="text-center py-8 text-secondary">Ładowanie...</div>
  );
}

export default function NewContractPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <NewContractContent />
    </Suspense>
  );
}
