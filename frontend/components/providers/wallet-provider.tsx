'use client';

import { useEffect } from 'react';
import { useWalletStore } from '@/stores/wallet-store';

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const autoReconnect = useWalletStore((state) => state.autoReconnect);

  useEffect(() => {
    // Wait for window.cardano to be available before attempting auto-reconnect
    const attemptReconnect = () => {
      if (typeof window !== 'undefined' && (window as any).cardano) {
        console.log('WalletProvider: window.cardano available, attempting auto-reconnect');
        autoReconnect();
      } else {
        console.log('WalletProvider: window.cardano not available yet, retrying...');
        // Retry after a short delay
        setTimeout(attemptReconnect, 100);
      }
    };

    // Start attempting reconnection
    const timer = setTimeout(attemptReconnect, 100);

    return () => clearTimeout(timer);
  }, [autoReconnect]);

  return <>{children}</>;
}
