import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

// Mock messages data
const mockMessages: Record<string, Array<{
  id: string;
  contractId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: number;
  readAt: number | null;
}>> = {
  'contract-1': [
    {
      id: 'msg-1',
      contractId: 'contract-1',
      senderId: '0x123...',
      senderName: 'Klient',
      content: 'Cześć! Cieszę się, że będziemy współpracować przy tym projekcie.',
      createdAt: Date.now() - 86400000 * 2,
      readAt: Date.now() - 86400000,
    },
    {
      id: 'msg-2',
      contractId: 'contract-1',
      senderId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
      senderName: 'Freelancer',
      content: 'Dzięki! Już zaczynam pracę nad pierwszym etapem. Masz jakieś dodatkowe wytyczne dotyczące kolorystyki?',
      createdAt: Date.now() - 86400000,
      readAt: Date.now() - 43200000,
    },
    {
      id: 'msg-3',
      contractId: 'contract-1',
      senderId: '0x123...',
      senderName: 'Klient',
      content: 'Tak, chciałbym żeby dominowały odcienie niebieskiego i fioletowego. Inspiracje wysłałem w załączniku do zlecenia.',
      createdAt: Date.now() - 43200000,
      readAt: null,
    },
  ],
};

// Mock contracts for verification
const mockContracts = [
  { id: 'contract-1', clientId: '0x123...', freelancerId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45' },
  { id: 'contract-2', clientId: '0x456...', freelancerId: '0x123...' },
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

  const messages = mockMessages[params.id] || [];

  return NextResponse.json({ messages });
}

export async function POST(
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

  try {
    const body = await request.json() as { content: string };
    const { content } = body;

    if (!content || content.trim() === '') {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    const isClient = contract.clientId === userId;
    const newMessage = {
      id: `msg-${Date.now()}`,
      contractId: params.id,
      senderId: userId,
      senderName: isClient ? 'Klient' : 'Freelancer',
      content: content.trim(),
      createdAt: Date.now(),
      readAt: null,
    };

    // In production, save to database
    if (!mockMessages[params.id]) {
      mockMessages[params.id] = [];
    }
    mockMessages[params.id].push(newMessage);

    return NextResponse.json({ message: newMessage }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
