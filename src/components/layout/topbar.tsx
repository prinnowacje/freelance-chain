import { ConnectWallet } from '@/components/web3/connect-wallet';

export function Topbar() {
  return (
    <header className="h-16 border-b border-slate-200 bg-white fixed top-0 left-64 right-0 z-10">
      <div className="h-full px-6 flex items-center justify-between">
        <div />
        <ConnectWallet />
      </div>
    </header>
  );
}
