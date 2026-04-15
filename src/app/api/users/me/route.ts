import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

// Note: Not using edge runtime due to next-auth crypto requirements

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // TODO: Fetch user from D1 database
  // For now, return mock data
  return NextResponse.json({
    id: (session as any).address || session.user?.email,
    name: session.user?.name || '',
    email: session.user?.email || '',
    walletAddress: (session as any).address || null,
    role: 'both',
    bio: '',
    skills: [],
    portfolioUrls: [],
  });
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      name?: string;
      bio?: string;
      role?: string;
      skills?: string[];
      portfolioUrls?: string[];
    };

    // TODO: Update user in D1 database
    // For now, just validate and return success
    const { name, bio, role, skills, portfolioUrls } = body;

    // In production, we would:
    // 1. Validate with Zod
    // 2. Update user in D1
    // 3. Return updated user

    return NextResponse.json({
      success: true,
      user: {
        id: (session as any).address || session.user?.email,
        name,
        bio,
        role,
        skills,
        portfolioUrls,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
