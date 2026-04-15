'use client';

import { useState, useEffect } from 'react';
import { formatUsdc, USDC_DECIMALS } from '@/lib/contracts/types';

interface UsdcBalanceProps {
  address: `0x${string}`;
}

export function UsdcBalance({ address }: UsdcBalanceProps) {
  const [balance, setBalance] = useState<bigint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
  }, [address]);

  const fetchBalance = async () => {
    try {
      // In production, call getUsdcBalance from escrow service
      // For MVP, show mock balance
      setBalance(BigInt(1500 * 10 ** USDC_DECIMALS)); // 1500 USDC
    } catch (error) {
      console.error('Failed to fetch USDC balance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="px-3 py-1.5 bg-slate-100 rounded-lg text-sm text-secondary">
        ...
      </div>
    );
  }

  if (balance === null) {
    return null;
  }

  return (
    <div className="px-3 py-1.5 bg-accent/10 rounded-lg text-sm font-medium text-accent">
      {formatUsdc(balance)} USDC
    </div>
  );
}
