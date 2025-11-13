'use client';

import { useEffect } from 'react';
import { useWalletStore } from '@/stores/wallet-store';

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const autoReconnect = useWalletStore((state) => state.autoReconnect);

  useEffect(() => {
    // Attempt to auto-reconnect on mount
    autoReconnect();
  }, [autoReconnect]);

  return <>{children}</>;
}
