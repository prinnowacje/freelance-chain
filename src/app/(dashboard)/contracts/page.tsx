'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ContractStatus,
  getContractStatusLabel,
  getContractStatusColor,
} from '@/lib/contracts/types';

interface Contract {
  id: string;
  jobTitle: string;
  clientId: string;
  freelancerId: string;
  totalAmount: number;
  releasedAmount: number;
  status: ContractStatus;
  createdAt: number;
}

type FilterRole = 'all' | 'client' | 'freelancer';
type FilterStatus = 'all' | ContractStatus;

export default function ContractsPage() {
  const { data: session } = useSession();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<FilterRole>('all');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  useEffect(() => {
    fetchContracts();
  }, [roleFilter, statusFilter]);

  const fetchContracts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.set('role', roleFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter.toString());

      const response = await fetch(`/api/contracts?${params}`);
      if (response.ok) {
        const data = await response.json() as { contracts: Contract[] };
        setContracts(data.contracts);
      }
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const userId = (session as any)?.address || session?.user?.email;

  if (!session) {
    return (
      <div className="text-center py-8">
        <p className="text-secondary mb-4">Zaloguj się, aby zobaczyć swoje kontrakty.</p>
        <Link href="/login">
          <Button>Zaloguj się</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">Moje kontrakty</h1>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-secondary">Rola:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as FilterRole)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="all">Wszystkie</option>
                <option value="client">Jako klient</option>
                <option value="freelancer">Jako freelancer</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-secondary">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value === 'all' ? 'all' : parseInt(e.target.value) as ContractStatus)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="all">Wszystkie</option>
                <option value={ContractStatus.Created}>Utworzone</option>
                <option value={ContractStatus.Active}>Aktywne</option>
                <option value={ContractStatus.Completed}>Zakończone</option>
                <option value={ContractStatus.Disputed}>W sporze</option>
                <option value={ContractStatus.Cancelled}>Anulowane</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contracts list */}
      {loading ? (
        <div className="text-center py-8 text-secondary">Ładowanie...</div>
      ) : contracts.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-secondary mb-4">Nie masz jeszcze żadnych kontraktów.</p>
            <Link href="/jobs">
              <Button variant="secondary">Przeglądaj zlecenia</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {contracts.map((contract) => {
            const isClient = userId === contract.clientId;
            const progress = contract.totalAmount > 0
              ? Math.round((contract.releasedAmount / contract.totalAmount) * 100)
              : 0;

            return (
              <Link key={contract.id} href={`/contracts/${contract.id}`}>
                <Card className="hover:border-accent/50 transition-colors cursor-pointer">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-primary">
                            {contract.jobTitle}
                          </h3>
                          <span className={`text-xs px-2 py-0.5 rounded ${getContractStatusColor(contract.status)}`}>
                            {getContractStatusLabel(contract.status)}
                          </span>
                        </div>
                        <div className="flex gap-4 text-sm text-secondary">
                          <span className={isClient ? 'text-accent' : ''}>
                            {isClient ? 'Jesteś klientem' : 'Jesteś freelancerem'}
                          </span>
                          <span>{formatDate(contract.createdAt)}</span>
                        </div>
                        {/* Progress bar */}
                        <div className="w-48">
                          <div className="flex justify-between text-xs text-secondary mb-1">
                            <span>Wypłacono</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5">
                            <div
                              className="bg-accent h-1.5 rounded-full"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-accent">
                          {contract.totalAmount} USDC
                        </div>
                        <div className="text-xs text-secondary">
                          {contract.releasedAmount} USDC wypłacono
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
