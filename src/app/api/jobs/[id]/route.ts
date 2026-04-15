import { NextRequest, NextResponse } from 'next/server';

// Note: Not using edge runtime for consistency with other API routes

// Mock jobs data (same as in /api/jobs)
const mockJobs = [
  {
    id: 'job-1',
    clientId: '0x123...',
    title: 'Logo design for DeFi project',
    description: 'We need a modern, clean logo for our decentralized finance application. The logo should convey trust and innovation. We are looking for someone with experience in crypto/blockchain branding who can deliver multiple concepts and revisions.',
    category: 'design',
    budgetUsdc: 500,
    deadlineDays: 7,
    status: 'open',
    createdAt: Date.now() - 86400000,
    milestones: [
      { id: 'ms-1', title: 'Wstępne koncepty', amountUsdc: 150, orderIndex: 0 },
      { id: 'ms-2', title: 'Rewizja i dopracowanie', amountUsdc: 200, orderIndex: 1 },
      { id: 'ms-3', title: 'Finalne pliki', amountUsdc: 150, orderIndex: 2 },
    ],
  },
  {
    id: 'job-2',
    clientId: '0x456...',
    title: 'React dashboard development',
    description: 'Looking for an experienced React developer to build an analytics dashboard with charts and real-time data updates. The dashboard should include user authentication, role-based access control, and integration with our REST API.',
    category: 'development',
    budgetUsdc: 2000,
    deadlineDays: 30,
    status: 'open',
    createdAt: Date.now() - 172800000,
    milestones: [
      { id: 'ms-4', title: 'Setup i architektura', amountUsdc: 400, orderIndex: 0 },
      { id: 'ms-5', title: 'Komponenty UI', amountUsdc: 600, orderIndex: 1 },
      { id: 'ms-6', title: 'Integracja API', amountUsdc: 500, orderIndex: 2 },
      { id: 'ms-7', title: 'Testy i deploy', amountUsdc: 500, orderIndex: 3 },
    ],
  },
];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const job = mockJobs.find((j) => j.id === params.id);

  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  return NextResponse.json({ job });
}
