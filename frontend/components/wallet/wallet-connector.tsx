'use client';

import { useState, useEffect } from 'react';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';
import { useWalletAuth } from '@/hooks/use-wallet-auth';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Wallet, LogOut, CheckCircle } from 'lucide-react';

interface AvailableWallet {
  name: string;
  displayName: string;
  icon: string;
  installed: boolean;
}

const SUPPORTED_WALLETS: Omit<AvailableWallet, 'installed'>[] = [
  { name: 'nami', displayName: 'Nami', icon: '🦎' },
  { name: 'eternl', displayName: 'Eternl', icon: '♾️' },
  { name: 'lace', displayName: 'Lace', icon: '🎀' },
  { name: 'flint', displayName: 'Flint', icon: '🔥' },
];

export function WalletConnector() {
  const { wallet, address, isConnected, isConnecting, connect, disconnect } = useWalletStore();
  const { isAuthenticated, logout } = useAuthStore();
  const { authenticate, isAuthenticating, error: authError } = useWalletAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [availableWallets, setAvailableWallets] = useState<AvailableWallet[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Detect available wallets
  useEffect(() => {
    const detectWallets = () => {
      if (typeof window === 'undefined') return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cardano = (window as Record<string, any>).cardano;
      if (!cardano) {
        setAvailableWallets(SUPPORTED_WALLETS.map((w) => ({ ...w, installed: false })));
        return;
      }

      const detected = SUPPORTED_WALLETS.map((wallet) => ({
        ...wallet,
        installed: !!cardano[wallet.name],
      }));

      setAvailableWallets(detected);
    };

    // Initial detection
    detectWallets();

    // Re-detect after a delay (wallets might load after page)
    const timer = setTimeout(detectWallets, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Auto-authenticate after wallet connection
  useEffect(() => {
    if (isConnected && !isAuthenticated && !isAuthenticating) {
      authenticate().catch((err) => {
        console.error('Auto-authentication failed:', err);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, isAuthenticated, isAuthenticating]);

  const handleConnect = async (walletName: string) => {
    setError(null);
    try {
      await connect(walletName);
      setIsModalOpen(false);
      // Authentication will happen automatically via useEffect
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
    }
  };

  const handleDisconnect = async () => {
    await logout();
    disconnect();
  };

  const formatAddress = (addr: string | null): string => {
    if (!addr) return '';
    // If it's a hex address, show first 8 and last 6 characters
    if (addr.length > 20) {
      return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
    }
    return addr;
  };

  if (isConnected && wallet) {
    return (
      <div className="flex items-center gap-2" role="status" aria-label="Wallet connection status">
        <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <span className="text-sm font-medium">{wallet.name}</span>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {formatAddress(address)}
          </span>
          {isAuthenticated && (
            <CheckCircle className="h-3 w-3 text-green-500" aria-label="Authenticated" />
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDisconnect}
          className="flex items-center gap-2"
          aria-label="Disconnect wallet"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Disconnect</span>
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button
        onClick={() => setIsModalOpen(true)}
        disabled={isConnecting || isAuthenticating}
        className="flex items-center gap-2"
        aria-label={
          isConnecting
            ? 'Connecting wallet'
            : isAuthenticating
            ? 'Authenticating wallet'
            : 'Connect wallet'
        }
      >
        <Wallet className="h-4 w-4" aria-hidden="true" />
        {isConnecting
          ? 'Connecting...'
          : isAuthenticating
          ? 'Authenticating...'
          : 'Connect Wallet'}
      </Button>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect Wallet</DialogTitle>
            <DialogDescription>
              Choose a wallet to connect to CardanoPay. Make sure you have the wallet extension
              installed.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 mt-4" role="list" aria-label="Available wallets">
            {availableWallets.map((wallet) => (
              <button
                key={wallet.name}
                onClick={() => wallet.installed && handleConnect(wallet.name)}
                disabled={!wallet.installed || isConnecting}
                className={`
                  w-full flex items-center gap-3 p-4 rounded-lg border-2 transition-all
                  ${
                    wallet.installed
                      ? 'border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 cursor-pointer'
                      : 'border-gray-100 dark:border-gray-800 opacity-50 cursor-not-allowed'
                  }
                  ${isConnecting ? 'opacity-50 cursor-wait' : ''}
                `}
                role="listitem"
                aria-label={`${wallet.displayName} wallet ${wallet.installed ? 'available' : 'not installed'}`}
                aria-disabled={!wallet.installed || isConnecting}
              >
                <span className="text-2xl" aria-hidden="true">
                  {wallet.icon}
                </span>
                <div className="flex-1 text-left">
                  <div className="font-medium">{wallet.displayName}</div>
                  {!wallet.installed && <div className="text-xs text-gray-500">Not installed</div>}
                </div>
                {wallet.installed && (
                  <div className="text-sm text-blue-600 dark:text-blue-400">Connect</div>
                )}
              </button>
            ))}
          </div>

          {(error || authError) && (
            <div
              className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
              role="alert"
              aria-live="assertive"
            >
              <p className="text-sm text-red-600 dark:text-red-400">{error || authError}</p>
            </div>
          )}

          {availableWallets.every((w) => !w.installed) && (
            <div
              className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg"
              role="alert"
              aria-live="polite"
            >
              <p className="text-sm text-yellow-800 dark:text-yellow-400">
                No wallets detected. Please install a Cardano wallet extension to continue.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
