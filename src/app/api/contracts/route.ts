import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { ContractStatus, MilestoneStatus } from '@/lib/contracts/types';

// Note: Not using edge runtime due to next-auth crypto requirements

// Mock contracts storage (in production, this would be in D1)
const mockContracts = [
  {
    id: 'contract-1',
    jobId: 'job-1',
    jobTitle: 'Logo design for DeFi project',
    clientId: '0x123...',
    freelancerId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    totalAmount: 500,
    releasedAmount: 150,
    status: ContractStatus.Active,
    createdAt: Date.now() - 86400000 * 3,
    txHash: '0xabc123...',
    milestones: [
      { id: 'ms-1', title: 'Wstępne koncepty', amountUsdc: 150, status: MilestoneStatus.Released, orderIndex: 0 },
      { id: 'ms-2', title: 'Rewizja i dopracowanie', amountUsdc: 200, status: MilestoneStatus.Funded, orderIndex: 1 },
      { id: 'ms-3', title: 'Finalne pliki', amountUsdc: 150, status: MilestoneStatus.Pending, orderIndex: 2 },
    ],
  },
  {
    id: 'contract-2',
    jobId: 'job-2',
    jobTitle: 'React dashboard development',
    clientId: '0x456...',
    freelancerId: '0x123...',
    totalAmount: 2000,
    releasedAmount: 0,
    status: ContractStatus.Created,
    createdAt: Date.now() - 86400000,
    txHash: '0xdef456...',
    milestones: [
      { id: 'ms-4', title: 'Setup i architektura', amountUsdc: 400, status: MilestoneStatus.Pending, orderIndex: 0 },
      { id: 'ms-5', title: 'Komponenty UI', amountUsdc: 600, status: MilestoneStatus.Pending, orderIndex: 1 },
      { id: 'ms-6', title: 'Integracja API', amountUsdc: 500, status: MilestoneStatus.Pending, orderIndex: 2 },
      { id: 'ms-7', title: 'Testy i deploy', amountUsdc: 500, status: MilestoneStatus.Pending, orderIndex: 3 },
    ],
  },
];

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session as any).address || session.user?.email;
  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const status = searchParams.get('status');

  let contracts = [...mockContracts];

  // Filter by role
  if (role === 'client') {
    contracts = contracts.filter((c) => c.clientId === userId);
  } else if (role === 'freelancer') {
    contracts = contracts.filter((c) => c.freelancerId === userId);
  } else {
    // Return contracts where user is either client or freelancer
    contracts = contracts.filter(
      (c) => c.clientId === userId || c.freelancerId === userId
    );
  }

  // Filter by status
  if (status && status !== 'all') {
    contracts = contracts.filter((c) => c.status === parseInt(status));
  }

  // Sort by newest first
  contracts.sort((a, b) => b.createdAt - a.createdAt);

  return NextResponse.json({ contracts });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      jobId: string;
      freelancerId: string;
      totalAmount: number;
      milestones: Array<{ title: string; amountUsdc: number }>;
      txHash?: string;
    };
    const { jobId, freelancerId, totalAmount, milestones, txHash } = body;

    // Validate required fields
    if (!jobId || !freelancerId || !totalAmount || !milestones || milestones.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const clientId = (session as any).address || session.user?.email;

    // In production, we would:
    // 1. Verify the transaction on blockchain
    // 2. Create contract in D1
    // 3. Link to on-chain contract ID

    const newContract = {
      id: `contract-${Date.now()}`,
      jobId,
      jobTitle: 'New Contract', // Would fetch from job
      clientId,
      freelancerId,
      totalAmount,
      releasedAmount: 0,
      status: ContractStatus.Created,
      createdAt: Date.now(),
      txHash: txHash || `0x${Date.now().toString(16)}`,
      milestones: milestones.map((m, i) => ({
        id: `milestone-${Date.now()}-${i}`,
        title: m.title,
        amountUsdc: m.amountUsdc,
        status: MilestoneStatus.Pending,
        orderIndex: i,
      })),
    };

    mockContracts.push(newContract);

    return NextResponse.json({ contract: newContract }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
