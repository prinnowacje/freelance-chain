// Contract status enum matching Solidity
export enum ContractStatus {
  Created = 0,
  Active = 1,
  Completed = 2,
  Disputed = 3,
  Cancelled = 4,
}

// Milestone status enum matching Solidity
export enum MilestoneStatus {
  Pending = 0,
  Funded = 1,
  Submitted = 2,
  Released = 3,
  Disputed = 4,
}

// Contract data structure
export interface EscrowContract {
  id: bigint;
  client: `0x${string}`;
  freelancer: `0x${string}`;
  jobId: string;
  totalAmount: bigint;
  releasedAmount: bigint;
  status: ContractStatus;
  createdAt: bigint;
  milestoneCount: bigint;
}

// Milestone data structure
export interface Milestone {
  title: string;
  amount: bigint;
  status: MilestoneStatus;
}

// Contract with milestones
export interface ContractWithMilestones extends EscrowContract {
  milestones: Milestone[];
}

// Helper functions for status labels
export function getContractStatusLabel(status: ContractStatus): string {
  const labels: Record<ContractStatus, string> = {
    [ContractStatus.Created]: 'Utworzony',
    [ContractStatus.Active]: 'Aktywny',
    [ContractStatus.Completed]: 'Zakończony',
    [ContractStatus.Disputed]: 'Spór',
    [ContractStatus.Cancelled]: 'Anulowany',
  };
  return labels[status] || 'Nieznany';
}

export function getMilestoneStatusLabel(status: MilestoneStatus): string {
  const labels: Record<MilestoneStatus, string> = {
    [MilestoneStatus.Pending]: 'Oczekuje',
    [MilestoneStatus.Funded]: 'Sfinansowany',
    [MilestoneStatus.Submitted]: 'Oddany',
    [MilestoneStatus.Released]: 'Wypłacony',
    [MilestoneStatus.Disputed]: 'Spór',
  };
  return labels[status] || 'Nieznany';
}

// Status color classes for UI
export function getContractStatusColor(status: ContractStatus): string {
  const colors: Record<ContractStatus, string> = {
    [ContractStatus.Created]: 'bg-yellow-100 text-yellow-700',
    [ContractStatus.Active]: 'bg-blue-100 text-blue-700',
    [ContractStatus.Completed]: 'bg-green-100 text-green-700',
    [ContractStatus.Disputed]: 'bg-red-100 text-red-700',
    [ContractStatus.Cancelled]: 'bg-slate-100 text-slate-700',
  };
  return colors[status] || 'bg-slate-100 text-slate-700';
}

export function getMilestoneStatusColor(status: MilestoneStatus): string {
  const colors: Record<MilestoneStatus, string> = {
    [MilestoneStatus.Pending]: 'bg-slate-100 text-slate-700',
    [MilestoneStatus.Funded]: 'bg-yellow-100 text-yellow-700',
    [MilestoneStatus.Submitted]: 'bg-blue-100 text-blue-700',
    [MilestoneStatus.Released]: 'bg-green-100 text-green-700',
    [MilestoneStatus.Disputed]: 'bg-red-100 text-red-700',
  };
  return colors[status] || 'bg-slate-100 text-slate-700';
}

// USDC helpers (6 decimals)
export const USDC_DECIMALS = 6;

export function formatUsdc(amount: bigint): string {
  const value = Number(amount) / 10 ** USDC_DECIMALS;
  return value.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parseUsdc(amount: number): bigint {
  return BigInt(Math.round(amount * 10 ** USDC_DECIMALS));
}

// Contract addresses for Polygon Amoy testnet
export const CONTRACT_ADDRESSES = {
  // These will be set after deployment
  escrow: (process.env.NEXT_PUBLIC_ESCROW_ADDRESS || '0x0000000000000000000000000000000000000000') as `0x${string}`,
  usdc: (process.env.NEXT_PUBLIC_USDC_ADDRESS || '0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582') as `0x${string}`, // USDC on Polygon Amoy
};

// Chain configuration
export const POLYGON_AMOY = {
  id: 80002,
  name: 'Polygon Amoy',
  network: 'polygon-amoy',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc-amoy.polygon.technology'],
    },
  },
  blockExplorers: {
    default: {
      name: 'PolygonScan',
      url: 'https://amoy.polygonscan.com',
    },
  },
  testnet: true,
};
