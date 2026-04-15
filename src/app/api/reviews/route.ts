import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

interface Review {
  id: string;
  contractId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment: string;
  createdAt: number;
}

// Mock reviews data
const mockReviews: Review[] = [
  {
    id: 'review-1',
    contractId: 'contract-old-1',
    reviewerId: '0x123...',
    revieweeId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    rating: 5,
    comment: 'Świetna praca! Profesjonalne podejście i terminowa realizacja. Polecam!',
    createdAt: Date.now() - 86400000 * 30,
  },
  {
    id: 'review-2',
    contractId: 'contract-old-1',
    reviewerId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    revieweeId: '0x123...',
    rating: 5,
    comment: 'Świetny klient, jasna komunikacja i szybkie płatności.',
    createdAt: Date.now() - 86400000 * 30,
  },
  {
    id: 'review-3',
    contractId: 'contract-old-2',
    reviewerId: '0x456...',
    revieweeId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    rating: 4,
    comment: 'Bardzo dobra jakość pracy. Drobne opóźnienie ale efekt końcowy był wart czekania.',
    createdAt: Date.now() - 86400000 * 15,
  },
];

// Mock contracts for validation
const mockContracts = [
  { id: 'contract-1', clientId: '0x123...', freelancerId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45', status: 'active' },
  { id: 'contract-2', clientId: '0x456...', freelancerId: '0x123...', status: 'created' },
  { id: 'contract-completed', clientId: '0x123...', freelancerId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45', status: 'completed' },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const contractId = searchParams.get('contractId');

  let reviews = [...mockReviews];

  if (userId) {
    reviews = reviews.filter(r => r.revieweeId === userId);
  }

  if (contractId) {
    reviews = reviews.filter(r => r.contractId === contractId);
  }

  // Calculate stats for user
  if (userId) {
    const userReviews = mockReviews.filter(r => r.revieweeId === userId);
    const avgRating = userReviews.length > 0
      ? userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length
      : 0;

    return NextResponse.json({
      reviews,
      stats: {
        averageRating: Math.round(avgRating * 10) / 10,
        totalReviews: userReviews.length,
      },
    });
  }

  return NextResponse.json({ reviews });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      contractId: string;
      rating: number;
      comment: string;
    };
    const { contractId, rating, comment } = body;

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    // Find contract
    const contract = mockContracts.find(c => c.id === contractId);
    if (!contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    // Verify contract is completed
    if (contract.status !== 'completed') {
      return NextResponse.json({ error: 'Can only review completed contracts' }, { status: 400 });
    }

    // Verify user is participant
    const userId = (session as any).address || session.user?.email;
    if (contract.clientId !== userId && contract.freelancerId !== userId) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Determine reviewee
    const revieweeId = contract.clientId === userId ? contract.freelancerId : contract.clientId;

    // Check if already reviewed
    const existingReview = mockReviews.find(
      r => r.contractId === contractId && r.reviewerId === userId
    );
    if (existingReview) {
      return NextResponse.json({ error: 'Already reviewed this contract' }, { status: 400 });
    }

    // Create review
    const newReview: Review = {
      id: `review-${Date.now()}`,
      contractId,
      reviewerId: userId,
      revieweeId,
      rating,
      comment: comment?.trim() || '',
      createdAt: Date.now(),
    };

    mockReviews.push(newReview);

    return NextResponse.json({ review: newReview }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
