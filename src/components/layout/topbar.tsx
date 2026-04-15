import { ConnectWallet } from '@/components/web3/connect-wallet';
import { NotificationBell } from './notification-bell';

export function Topbar() {
  return (
    <header className="h-16 border-b border-slate-200 bg-white fixed top-0 left-64 right-0 z-10">
      <div className="h-full px-6 flex items-center justify-between">
        <div />
        <div className="flex items-center gap-4">
          <NotificationBell />
          <ConnectWallet />
        </div>
      </div>
    </header>
  );
}
