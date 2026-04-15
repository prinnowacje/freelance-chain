import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConnectWallet } from '@/components/web3/connect-wallet';

// Mock next-auth
vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: null, status: 'unauthenticated' }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

describe('ConnectWallet', () => {
  it('renders connect button when not connected', () => {
    render(<ConnectWallet />);
    expect(screen.getByRole('button', { name: /połącz/i })).toBeInTheDocument();
  });
});
