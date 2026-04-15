'use client';

import { useState, useEffect } from 'react';

interface ReputationBadgeProps {
  userId: string;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
}

interface Stats {
  averageRating: number;
  totalReviews: number;
}

export function ReputationBadge({ userId, size = 'md', showCount = true }: ReputationBadgeProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [userId]);

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/reviews?userId=${userId}`);
      if (response.ok) {
        const data = await response.json() as { stats: Stats };
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch reputation:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`inline-flex items-center gap-1 ${
        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
      } text-secondary`}>
        ...
      </div>
    );
  }

  if (!stats || stats.totalReviews === 0) {
    return (
      <div className={`inline-flex items-center gap-1 ${
        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
      } text-secondary`}>
        Nowy użytkownik
      </div>
    );
  }

  const starSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className={`inline-flex items-center gap-1.5 ${
      size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
    }`}>
      <span className={starSize}>⭐</span>
      <span className="font-semibold text-primary">
        {stats.averageRating.toFixed(1)}
      </span>
      {showCount && (
        <span className="text-secondary">
          ({stats.totalReviews} {stats.totalReviews === 1 ? 'opinia' :
            stats.totalReviews < 5 ? 'opinie' : 'opinii'})
        </span>
      )}
    </div>
  );
}
