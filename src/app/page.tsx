import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-5xl font-bold text-primary">
          FreelanceChain
        </h1>
        <p className="text-xl text-secondary">
          Bezpieczna platforma dla freelancerów kreatywnych.
          Smart kontrakty zabezpieczają każdą transakcję.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login">
            <Button size="lg">Zaloguj się</Button>
          </Link>
          <Link href="/register">
            <Button variant="secondary" size="lg">Załóż konto</Button>
          </Link>
        </div>
        <div className="pt-8 flex items-center justify-center gap-8 text-sm text-secondary">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Polygon Network
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-accent rounded-full"></span>
            USDC Payments
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            MetaMask Ready
          </div>
        </div>
      </div>
    </main>
  );
}
