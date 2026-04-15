'use client';

import { useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { SiweMessage } from 'siwe';
import { BrowserProvider } from 'ethers';
import { Button } from '@/components/ui/button';

export function ConnectWallet() {
  const { data: session, status } = useSession();
  const [isConnecting, setIsConnecting] = useState(false);

  const address = (session as any)?.address;

  const connectWallet = async () => {
    try {
      setIsConnecting(true);

      if (typeof window.ethereum === 'undefined') {
        alert('Zainstaluj MetaMask!');
        return;
      }

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const walletAddress = await signer.getAddress();
      const chainId = (await provider.getNetwork()).chainId;

      const message = new SiweMessage({
        domain: window.location.host,
        address: walletAddress,
        statement: 'Zaloguj się do FreelanceChain',
        uri: window.location.origin,
        version: '1',
        chainId: Number(chainId),
        nonce: Math.random().toString(36).substring(2),
      });

      const signature = await signer.signMessage(message.prepareMessage());

      await signIn('siwe', {
        message: JSON.stringify(message),
        signature,
        redirect: false,
      });
    } catch (error) {
      console.error('Connection failed:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    signOut({ redirect: false });
  };

  if (status === 'loading') {
    return (
      <Button variant="ghost" disabled>
        Ładowanie...
      </Button>
    );
  }

  if (address) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm text-secondary">
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>
        <Button variant="ghost" size="sm" onClick={disconnect}>
          Rozłącz
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={connectWallet} disabled={isConnecting}>
      {isConnecting ? 'Łączenie...' : 'Połącz portfel'}
    </Button>
  );
}
