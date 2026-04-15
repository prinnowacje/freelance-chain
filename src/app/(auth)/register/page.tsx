import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ConnectWallet } from '@/components/web3/connect-wallet';

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Załóż konto</CardTitle>
          <p className="text-secondary text-sm mt-2">
            Połącz portfel MetaMask aby rozpocząć
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <ConnectWallet />
          </div>

          <div className="bg-slate-100 rounded-lg p-4 text-sm text-secondary">
            <p className="font-medium text-primary mb-2">Dlaczego MetaMask?</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Bezpieczne płatności w USDC</li>
              <li>Smart kontrakty chronią Twoje środki</li>
              <li>Historia transakcji na blockchainie</li>
            </ul>
          </div>

          <p className="text-center text-sm">
            Masz już konto?{' '}
            <Link href="/login" className="text-accent hover:underline">
              Zaloguj się
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
