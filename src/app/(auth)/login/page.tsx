import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ConnectWallet } from '@/components/web3/connect-wallet';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Zaloguj się</CardTitle>
          <p className="text-secondary text-sm mt-2">
            Użyj portfela MetaMask lub załóż konto email
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <ConnectWallet />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-secondary">lub</span>
            </div>
          </div>

          <p className="text-center text-sm text-secondary">
            Logowanie przez email będzie dostępne wkrótce.
          </p>

          <p className="text-center text-sm">
            Nie masz konta?{' '}
            <Link href="/register" className="text-accent hover:underline">
              Zarejestruj się
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
