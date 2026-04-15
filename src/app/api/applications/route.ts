import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

// Note: Not using edge runtime due to next-auth crypto requirements

// Mock applications storage (in production, this would be in D1)
const mockApplications: Array<{
  id: string;
  jobId: string;
  freelancerId: string;
  coverLetter: string;
  proposedRate?: number;
  estimatedDays?: number;
  status: string;
  createdAt: number;
}> = [];

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');

  const userId = (session as any).address || session.user?.email;

  let applications = [...mockApplications];

  // Filter by job if specified
  if (jobId) {
    applications = applications.filter((app) => app.jobId === jobId);
  } else {
    // If no jobId, return user's own applications
    applications = applications.filter((app) => app.freelancerId === userId);
  }

  return NextResponse.json({ applications });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      jobId: string;
      coverLetter: string;
      proposedRate?: number;
      estimatedDays?: number;
    };
    const { jobId, coverLetter, proposedRate, estimatedDays } = body;

    // Validate required fields
    if (!jobId || !coverLetter) {
      return NextResponse.json(
        { error: 'jobId and coverLetter are required' },
        { status: 400 }
      );
    }

    if (coverLetter.length < 50) {
      return NextResponse.json(
        { error: 'Cover letter must be at least 50 characters' },
        { status: 400 }
      );
    }

    const freelancerId = (session as any).address || session.user?.email;

    // Check if user already applied to this job
    const existingApplication = mockApplications.find(
      (app) => app.jobId === jobId && app.freelancerId === freelancerId
    );

    if (existingApplication) {
      return NextResponse.json(
        { error: 'You have already applied to this job' },
        { status: 400 }
      );
    }

    // In production, we would:
    // 1. Validate with Zod
    // 2. Check if job exists and is open
    // 3. Create application in D1
    // 4. Notify the client

    const newApplication = {
      id: `app-${Date.now()}`,
      jobId,
      freelancerId,
      coverLetter,
      proposedRate: proposedRate || undefined,
      estimatedDays: estimatedDays || undefined,
      status: 'pending',
      createdAt: Date.now(),
    };

    mockApplications.push(newApplication);

    return NextResponse.json({ application: newApplication }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
