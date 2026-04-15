import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: number;
}

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    type: 'milestone_funded',
    title: 'Etap sfinansowany',
    message: 'Klient sfinansował etap "Rewizja i dopracowanie" w kontrakcie Logo design',
    link: '/contracts/contract-1',
    read: false,
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'notif-2',
    userId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    type: 'new_message',
    title: 'Nowa wiadomość',
    message: 'Otrzymałeś nową wiadomość od klienta w kontrakcie Logo design',
    link: '/contracts/contract-1',
    read: false,
    createdAt: Date.now() - 7200000,
  },
  {
    id: 'notif-3',
    userId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    type: 'contract_created',
    title: 'Nowy kontrakt',
    message: 'Utworzono nowy kontrakt dla zlecenia "React dashboard development"',
    link: '/contracts/contract-2',
    read: true,
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'notif-4',
    userId: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD45',
    type: 'application_accepted',
    title: 'Aplikacja zaakceptowana',
    message: 'Twoja aplikacja na zlecenie "Logo design for DeFi project" została zaakceptowana',
    link: '/contracts/contract-1',
    read: true,
    createdAt: Date.now() - 172800000,
  },
];

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session as any).address || session.user?.email;

  // Filter notifications for current user
  const userNotifications = mockNotifications.filter(n => n.userId === userId);
  const unreadCount = userNotifications.filter(n => !n.read).length;

  return NextResponse.json({
    notifications: userNotifications,
    unreadCount,
  });
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json() as { notificationIds?: string[]; markAllRead?: boolean };
    const { notificationIds, markAllRead } = body;

    const userId = (session as any).address || session.user?.email;

    if (markAllRead) {
      // Mark all user's notifications as read
      mockNotifications.forEach(n => {
        if (n.userId === userId) {
          n.read = true;
        }
      });
    } else if (notificationIds && notificationIds.length > 0) {
      // Mark specific notifications as read
      mockNotifications.forEach(n => {
        if (notificationIds.includes(n.id) && n.userId === userId) {
          n.read = true;
        }
      });
    }

    const userNotifications = mockNotifications.filter(n => n.userId === userId);
    const unreadCount = userNotifications.filter(n => !n.read).length;

    return NextResponse.json({
      notifications: userNotifications,
      unreadCount,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
