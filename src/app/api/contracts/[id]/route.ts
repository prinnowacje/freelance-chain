import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { ContractStatus, MilestoneStatus } from '@/lib/contracts/types';

// Note: Not using edge runtime due to next-auth crypto requirements

// Mock contracts data (same as main route)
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
    txHash: '0xabc123def456789012345678901234567890123456789012345678901234abcd',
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
    txHash: '0xdef456789012345678901234567890123456789012345678901234567890abcd',
    milestones: [
      { id: 'ms-4', title: 'Setup i architektura', amountUsdc: 400, status: MilestoneStatus.Pending, orderIndex: 0 },
      { id: 'ms-5', title: 'Komponenty UI', amountUsdc: 600, status: MilestoneStatus.Pending, orderIndex: 1 },
      { id: 'ms-6', title: 'Integracja API', amountUsdc: 500, status: MilestoneStatus.Pending, orderIndex: 2 },
      { id: 'ms-7', title: 'Testy i deploy', amountUsdc: 500, status: MilestoneStatus.Pending, orderIndex: 3 },
    ],
  },
];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contract = mockContracts.find((c) => c.id === params.id);

  if (!contract) {
    return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
  }

  // Verify user is participant
  const userId = (session as any).address || session.user?.email;
  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  return NextResponse.json({ contract });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contract = mockContracts.find((c) => c.id === params.id);

  if (!contract) {
    return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
  }

  const userId = (session as any).address || session.user?.email;
  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  try {
    const body = await request.json() as {
      action: 'fund' | 'submit' | 'release' | 'dispute';
      milestoneIndex: number;
      txHash?: string;
    };
    const { action, milestoneIndex, txHash } = body;

    if (milestoneIndex < 0 || milestoneIndex >= contract.milestones.length) {
      return NextResponse.json({ error: 'Invalid milestone index' }, { status: 400 });
    }

    const milestone = contract.milestones[milestoneIndex];

    // In production, verify on-chain state matches

    switch (action) {
      case 'fund':
        if (userId !== contract.clientId) {
          return NextResponse.json({ error: 'Only client can fund' }, { status: 403 });
        }
        if (milestone.status !== MilestoneStatus.Pending) {
          return NextResponse.json({ error: 'Invalid milestone status' }, { status: 400 });
        }
        milestone.status = MilestoneStatus.Funded;
        contract.status = ContractStatus.Active;
        break;

      case 'submit':
        if (userId !== contract.freelancerId) {
          return NextResponse.json({ error: 'Only freelancer can submit' }, { status: 403 });
        }
        if (milestone.status !== MilestoneStatus.Funded) {
          return NextResponse.json({ error: 'Invalid milestone status' }, { status: 400 });
        }
        milestone.status = MilestoneStatus.Submitted;
        break;

      case 'release':
        if (userId !== contract.clientId) {
          return NextResponse.json({ error: 'Only client can release' }, { status: 403 });
        }
        if (milestone.status !== MilestoneStatus.Funded && milestone.status !== MilestoneStatus.Submitted) {
          return NextResponse.json({ error: 'Invalid milestone status' }, { status: 400 });
        }
        milestone.status = MilestoneStatus.Released;
        contract.releasedAmount += milestone.amountUsdc;
        if (contract.releasedAmount === contract.totalAmount) {
          contract.status = ContractStatus.Completed;
        }
        break;

      case 'dispute':
        if (milestone.status !== MilestoneStatus.Funded && milestone.status !== MilestoneStatus.Submitted) {
          return NextResponse.json({ error: 'Invalid milestone status' }, { status: 400 });
        }
        milestone.status = MilestoneStatus.Disputed;
        contract.status = ContractStatus.Disputed;
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json({ contract });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
