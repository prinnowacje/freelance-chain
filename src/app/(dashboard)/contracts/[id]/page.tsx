'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ContractStatus,
  MilestoneStatus,
  getContractStatusLabel,
  getContractStatusColor,
  getMilestoneStatusLabel,
  getMilestoneStatusColor,
} from '@/lib/contracts/types';
import { MessageThread } from '@/components/contracts';
import { ReviewForm } from '@/components/reviews';

interface ContractMilestone {
  id: string;
  title: string;
  amountUsdc: number;
  status: MilestoneStatus;
  orderIndex: number;
}

interface Contract {
  id: string;
  jobId: string;
  jobTitle: string;
  clientId: string;
  freelancerId: string;
  totalAmount: number;
  releasedAmount: number;
  status: ContractStatus;
  createdAt: number;
  milestones: ContractMilestone[];
  txHash?: string;
}

export default function ContractDetailPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchContract();
  }, [params.id]);

  const fetchContract = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/contracts/${params.id}`);
      if (response.ok) {
        const data = await response.json() as { contract: Contract };
        setContract(data.contract);
      }
    } catch (error) {
      console.error('Failed to fetch contract:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFundMilestone = async (milestoneIndex: number) => {
    setActionLoading(`fund-${milestoneIndex}`);
    try {
      // In production: call smart contract
      await new Promise(resolve => setTimeout(resolve, 1500));
      await fetchContract();
    } catch (error) {
      console.error('Failed to fund milestone:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSubmitMilestone = async (milestoneIndex: number) => {
    setActionLoading(`submit-${milestoneIndex}`);
    try {
      // In production: call smart contract
      await new Promise(resolve => setTimeout(resolve, 1500));
      await fetchContract();
    } catch (error) {
      console.error('Failed to submit milestone:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReleaseMilestone = async (milestoneIndex: number) => {
    setActionLoading(`release-${milestoneIndex}`);
    try {
      // In production: call smart contract
      await new Promise(resolve => setTimeout(resolve, 1500));
      await fetchContract();
    } catch (error) {
      console.error('Failed to release milestone:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRaiseDispute = async (milestoneIndex: number) => {
    if (!confirm('Czy na pewno chcesz zgłosić spór dla tego etapu?')) return;

    setActionLoading(`dispute-${milestoneIndex}`);
    try {
      // In production: call smart contract
      await new Promise(resolve => setTimeout(resolve, 1500));
      await fetchContract();
    } catch (error) {
      console.error('Failed to raise dispute:', error);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-secondary">Ładowanie...</div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-8">
        <p className="text-secondary mb-4">Kontrakt nie został znaleziony.</p>
        <Link href="/contracts">
          <Button variant="secondary">Wróć do kontraktów</Button>
        </Link>
      </div>
    );
  }

  const userId = (session as any)?.address || session?.user?.email;
  const isClient = userId === contract.clientId;
  const isFreelancer = userId === contract.freelancerId;
  const progress = contract.totalAmount > 0
    ? Math.round((contract.releasedAmount / contract.totalAmount) * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/contracts" className="text-sm text-secondary hover:text-accent mb-2 inline-block">
            ← Wróć do kontraktów
          </Link>
          <h1 className="text-2xl font-bold text-primary">{contract.jobTitle}</h1>
          <p className="text-sm text-secondary mt-1">
            Kontrakt #{contract.id.slice(0, 8)}
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getContractStatusColor(contract.status)}`}>
          {getContractStatusLabel(contract.status)}
        </div>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-primary">Postęp płatności</span>
            <span className="text-sm text-secondary">
              {contract.releasedAmount} / {contract.totalAmount} USDC
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-accent h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-secondary">
            <span>Wypłacono: {contract.releasedAmount} USDC</span>
            <span>{progress}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Parties */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-secondary">Klient</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium text-primary">
              {contract.clientId.slice(0, 6)}...{contract.clientId.slice(-4)}
            </p>
            {isClient && (
              <span className="text-xs text-accent">(Ty)</span>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-secondary">Freelancer</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium text-primary">
              {contract.freelancerId.slice(0, 6)}...{contract.freelancerId.slice(-4)}
            </p>
            {isFreelancer && (
              <span className="text-xs text-accent">(Ty)</span>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle>Etapy płatności</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {contract.milestones
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((milestone, index) => (
                <div
                  key={milestone.id}
                  className="p-4 border border-slate-200 rounded-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-primary">{milestone.title}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded ${getMilestoneStatusColor(milestone.status)}`}>
                          {getMilestoneStatusLabel(milestone.status)}
                        </span>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-accent">
                      {milestone.amountUsdc} USDC
                    </span>
                  </div>

                  {/* Actions based on status and role */}
                  <div className="flex gap-2 mt-3">
                    {/* Client can fund pending milestones */}
                    {isClient && milestone.status === MilestoneStatus.Pending && (
                      <Button
                        size="sm"
                        onClick={() => handleFundMilestone(index)}
                        disabled={actionLoading === `fund-${index}`}
                      >
                        {actionLoading === `fund-${index}` ? 'Finansowanie...' : 'Sfinansuj etap'}
                      </Button>
                    )}

                    {/* Freelancer can submit funded milestones */}
                    {isFreelancer && milestone.status === MilestoneStatus.Funded && (
                      <Button
                        size="sm"
                        onClick={() => handleSubmitMilestone(index)}
                        disabled={actionLoading === `submit-${index}`}
                      >
                        {actionLoading === `submit-${index}` ? 'Wysyłanie...' : 'Oddaj pracę'}
                      </Button>
                    )}

                    {/* Client can release submitted milestones */}
                    {isClient && (milestone.status === MilestoneStatus.Funded || milestone.status === MilestoneStatus.Submitted) && (
                      <Button
                        size="sm"
                        onClick={() => handleReleaseMilestone(index)}
                        disabled={actionLoading === `release-${index}`}
                      >
                        {actionLoading === `release-${index}` ? 'Zwalnianie...' : 'Zatwierdź i wypłać'}
                      </Button>
                    )}

                    {/* Both can raise dispute on funded/submitted milestones */}
                    {(isClient || isFreelancer) &&
                     (milestone.status === MilestoneStatus.Funded || milestone.status === MilestoneStatus.Submitted) && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRaiseDispute(index)}
                        disabled={actionLoading === `dispute-${index}`}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {actionLoading === `dispute-${index}` ? '...' : 'Zgłoś spór'}
                      </Button>
                    )}

                    {/* Released milestone - show checkmark */}
                    {milestone.status === MilestoneStatus.Released && (
                      <span className="text-green-600 text-sm flex items-center gap-1">
                        ✓ Wypłacono
                      </span>
                    )}

                    {/* Disputed milestone */}
                    {milestone.status === MilestoneStatus.Disputed && (
                      <span className="text-red-600 text-sm">
                        Spór w trakcie rozwiązywania
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Transaction info */}
      {contract.txHash && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Dane blockchain</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-secondary">Sieć:</span>
                <span className="text-primary">Polygon Amoy</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Hash transakcji:</span>
                <a
                  href={`https://amoy.polygonscan.com/tx/${contract.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  {contract.txHash.slice(0, 10)}...{contract.txHash.slice(-8)}
                </a>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Utworzono:</span>
                <span className="text-primary">
                  {new Date(contract.createdAt).toLocaleDateString('pl-PL')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Messages */}
      {userId && (
        <MessageThread
          contractId={contract.id}
          currentUserId={userId}
        />
      )}

      {/* Review section - show for completed contracts */}
      {contract.status === ContractStatus.Completed && userId && (
        <ReviewForm
          contractId={contract.id}
          revieweeName={isClient
            ? `${contract.freelancerId.slice(0, 6)}...${contract.freelancerId.slice(-4)}`
            : `${contract.clientId.slice(0, 6)}...${contract.clientId.slice(-4)}`
          }
          onSuccess={() => {
            // Could refresh contract or show success message
          }}
        />
      )}
    </div>
  );
}
