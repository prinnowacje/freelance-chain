'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Contract {
  id: string;
  jobTitle: string;
  status: string;
  totalAmount: number;
  releasedAmount: number;
}

interface Job {
  id: string;
  title: string;
  budgetUsdc: number;
  status: string;
  createdAt: number;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: number;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [session]);

  const fetchData = async () => {
    try {
      const [contractsRes, jobsRes, notifRes] = await Promise.all([
        fetch('/api/contracts'),
        fetch('/api/jobs'),
        fetch('/api/notifications'),
      ]);

      if (contractsRes.ok) {
        const data = await contractsRes.json() as { contracts: Contract[] };
        setContracts(data.contracts || []);
      }

      if (jobsRes.ok) {
        const data = await jobsRes.json() as { jobs: Job[] };
        setJobs(data.jobs || []);
      }

      if (notifRes.ok) {
        const data = await notifRes.json() as { notifications: Notification[] };
        setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const activeContracts = contracts.filter(c => c.status === 'active' || c.status === 'created');
  const completedContracts = contracts.filter(c => c.status === 'completed');
  const totalEarnings = completedContracts.reduce((sum, c) => sum + c.releasedAmount, 0);
  const unreadNotifications = notifications.filter(n => !n.read);
  const openJobs = jobs.filter(j => j.status === 'open');

  const stats = [
    {
      name: 'Aktywne kontrakty',
      value: activeContracts.length.toString(),
      color: 'text-blue-500',
      icon: '📋',
    },
    {
      name: 'Otwarte zlecenia',
      value: openJobs.length.toString(),
      color: 'text-green-500',
      icon: '📝',
    },
    {
      name: 'Zarobki (USDC)',
      value: totalEarnings.toString(),
      color: 'text-accent',
      icon: '💰',
    },
    {
      name: 'Powiadomienia',
      value: unreadNotifications.length.toString(),
      color: unreadNotifications.length > 0 ? 'text-red-500' : 'text-slate-400',
      icon: '🔔',
    },
  ];

  if (!session) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-primary mb-4">Witaj w FreelanceChain</h1>
        <p className="text-secondary mb-6">
          Zdecentralizowana platforma dla freelancerów z płatnościami escrow na blockchainie.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login">
            <Button>Zaloguj się</Button>
          </Link>
          <Link href="/register">
            <Button variant="secondary">Zarejestruj</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-8 text-secondary">Ładowanie dashboardu...</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">Dashboard</h1>
        <div className="flex gap-3">
          <Link href="/jobs/new">
            <Button>+ Nowe zlecenie</Button>
          </Link>
          <Link href="/jobs">
            <Button variant="secondary">Przeglądaj zlecenia</Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <span className="text-3xl">{stat.icon}</span>
                <div>
                  <p className="text-sm text-secondary">{stat.name}</p>
                  <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent contracts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Aktywne kontrakty</CardTitle>
            <Link href="/contracts" className="text-sm text-accent hover:underline">
              Zobacz wszystkie →
            </Link>
          </CardHeader>
          <CardContent>
            {activeContracts.length === 0 ? (
              <p className="text-secondary text-sm">Brak aktywnych kontraktów.</p>
            ) : (
              <div className="space-y-3">
                {activeContracts.slice(0, 3).map((contract) => (
                  <Link
                    key={contract.id}
                    href={`/contracts/${contract.id}`}
                    className="block p-3 rounded-lg border border-slate-200 hover:border-accent transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-primary">{contract.jobTitle}</p>
                        <p className="text-sm text-secondary">
                          {contract.releasedAmount} / {contract.totalAmount} USDC
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-1 rounded ${
                          contract.status === 'active' ? 'bg-green-100 text-green-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {contract.status === 'active' ? 'Aktywny' : 'Utworzony'}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent jobs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Otwarte zlecenia</CardTitle>
            <Link href="/jobs" className="text-sm text-accent hover:underline">
              Zobacz wszystkie →
            </Link>
          </CardHeader>
          <CardContent>
            {openJobs.length === 0 ? (
              <p className="text-secondary text-sm">Brak otwartych zleceń.</p>
            ) : (
              <div className="space-y-3">
                {openJobs.slice(0, 3).map((job) => (
                  <Link
                    key={job.id}
                    href={`/jobs/${job.id}`}
                    className="block p-3 rounded-lg border border-slate-200 hover:border-accent transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-primary">{job.title}</p>
                        <p className="text-sm text-secondary">
                          {new Date(job.createdAt).toLocaleDateString('pl-PL')}
                        </p>
                      </div>
                      <span className="font-semibold text-accent">{job.budgetUsdc} USDC</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent notifications */}
      {unreadNotifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Nowe powiadomienia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {unreadNotifications.slice(0, 5).map((notif) => (
                <div
                  key={notif.id}
                  className="flex items-start gap-3 p-2 bg-accent/5 rounded-lg"
                >
                  <span className="text-accent">●</span>
                  <div>
                    <p className="font-medium text-primary text-sm">{notif.title}</p>
                    <p className="text-xs text-secondary">{notif.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
