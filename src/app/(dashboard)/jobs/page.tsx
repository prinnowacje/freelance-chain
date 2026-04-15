'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { jobCategories } from '@/lib/validations/job';

interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetUsdc: number;
  deadlineDays: number;
  status: string;
  createdAt: number;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchJobs();
  }, [category]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);

      const response = await fetch(`/api/jobs?${params}`);
      const data = await response.json() as { jobs: Job[] };
      setJobs(data.jobs);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (value: string) => {
    return jobCategories.find((c) => c.value === value)?.label || value;
  };

  const formatDate = (timestamp: number) => {
    const days = Math.floor((Date.now() - timestamp) / 86400000);
    if (days === 0) return 'Dzisiaj';
    if (days === 1) return 'Wczoraj';
    return `${days} dni temu`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">Zlecenia</h1>
        <Link href="/jobs/new">
          <Button>+ Nowe zlecenie</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex gap-4 items-center">
            <span className="text-sm font-medium text-secondary">Kategoria:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="all">Wszystkie</option>
              {jobCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Jobs list */}
      {loading ? (
        <div className="text-center py-8 text-secondary">Ładowanie...</div>
      ) : jobs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-secondary">
            Brak zleceń w tej kategorii.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <Card className="hover:border-accent/50 transition-colors cursor-pointer">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-primary">{job.title}</h3>
                      <p className="text-sm text-secondary line-clamp-2">
                        {job.description}
                      </p>
                      <div className="flex gap-4 text-xs text-secondary pt-2">
                        <span className="px-2 py-1 rounded bg-slate-100">
                          {getCategoryLabel(job.category)}
                        </span>
                        <span>{formatDate(job.createdAt)}</span>
                        <span>{job.deadlineDays} dni deadline</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-accent">
                        {job.budgetUsdc} USDC
                      </div>
                      <div className="text-xs text-secondary">{job.status}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
