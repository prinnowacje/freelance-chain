import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

// Note: Not using edge runtime due to next-auth crypto requirements

// Mock jobs data (in production, this would be in D1)
const mockJobs = [
  {
    id: 'job-1',
    clientId: '0x123...',
    title: 'Logo design for DeFi project',
    description: 'We need a modern, clean logo for our decentralized finance application. The logo should convey trust and innovation.',
    category: 'design',
    budgetUsdc: 500,
    deadlineDays: 7,
    status: 'open',
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'job-2',
    clientId: '0x456...',
    title: 'React dashboard development',
    description: 'Looking for an experienced React developer to build an analytics dashboard with charts and real-time data updates.',
    category: 'development',
    budgetUsdc: 2000,
    deadlineDays: 30,
    status: 'open',
    createdAt: Date.now() - 172800000,
  },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const minBudget = searchParams.get('minBudget');
  const maxBudget = searchParams.get('maxBudget');

  let jobs = [...mockJobs];

  // Filter by category
  if (category && category !== 'all') {
    jobs = jobs.filter((job) => job.category === category);
  }

  // Filter by budget
  if (minBudget) {
    jobs = jobs.filter((job) => job.budgetUsdc >= parseInt(minBudget));
  }
  if (maxBudget) {
    jobs = jobs.filter((job) => job.budgetUsdc <= parseInt(maxBudget));
  }

  // Sort by newest first
  jobs.sort((a, b) => b.createdAt - a.createdAt);

  return NextResponse.json({ jobs });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as {
      title: string;
      description: string;
      category: string;
      budgetUsdc: number;
      deadlineDays: number;
      milestones: Array<{ title: string; amountUsdc: number }>;
    };
    const { title, description, category, budgetUsdc, deadlineDays, milestones } = body;

    // In production, we would:
    // 1. Validate with Zod
    // 2. Create job in D1
    // 3. Create milestones in D1
    // 4. Return created job

    const newJob = {
      id: `job-${Date.now()}`,
      clientId: (session as any).address || session.user?.email,
      title,
      description,
      category,
      budgetUsdc,
      deadlineDays,
      status: 'open',
      createdAt: Date.now(),
      milestones: milestones.map((m: any, i: number) => ({
        id: `milestone-${Date.now()}-${i}`,
        title: m.title,
        amountUsdc: m.amountUsdc,
        orderIndex: i,
      })),
    };

    return NextResponse.json({ job: newJob }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
