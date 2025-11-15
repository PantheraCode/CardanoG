'use client';

import { useState, useEffect } from 'react';
import { useWalletStore } from '@/stores/wallet-store';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface WalletConnectorProps {
  showIcon?: boolean;
}

export function WalletConnector({ showIcon = false }: WalletConnectorProps) {
  const { isConnected, wallet, address, balance, connect, disconnect, refreshBalance } = useWalletStore();
  const [availableWallets, setAvailableWallets] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for available wallets
    if (typeof window !== 'undefined') {
      const cardano = (window as any).cardano;
      if (cardano) {
        const wallets = Object.keys(cardano)
          .filter(key => cardano[key]?.enable)
          .map(key => ({
            name: key,
            icon: cardano[key].icon,
            apiVersion: cardano[key].apiVersion || '1.0.0'
          }));
        setAvailableWallets(wallets);
      }
    }
  }, []);

  useEffect(() => {
    // Update balance periodically
    if (isConnected && wallet) {
      const interval = setInterval(async () => {
        try {
          await refreshBalance();
        } catch (err) {
          console.error('Failed to update balance:', err);
        }
      }, 30000); // Every 30 seconds

      return () => clearInterval(interval);
    }
    return undefined;
  }, [isConnected, wallet, refreshBalance]);

  const handleConnect = async (name: string) => {
    setIsConnecting(true);
    setError(null);

    try {
      await connect(name);
      setIsOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    disconnect();
  };

  const formatAddress = (addr: string) => {
    if (!addr) return '';
    return `${addr.slice(0, 8)}...${addr.slice(-8)}`;
  };

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="font-semibold text-white text-[15px]">{balance?.ada ? `${balance.ada} ADA` : 'Loading...'}</div>
          <div className="text-gray-400 text-xs">{formatAddress(address)}</div>
        </div>
        <button 
          onClick={handleDisconnect}
          className="px-5 py-2.5 rounded-full border border-purple-500/30 text-purple-300 text-[15px] font-semibold hover:bg-purple-500/10 hover:border-purple-500/50 transition-all"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="px-7 py-3 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-white text-[15px] font-bold hover:shadow-lg hover:shadow-purple-500/50 hover:scale-105 transition-all flex items-center gap-2"
      >
        {showIcon && (
          <svg 
            className="w-5 h-5" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" 
            />
          </svg>
        )}
        Connect Wallet
      </button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-600/20 flex items-center justify-center">
              <svg 
                className="w-8 h-8 text-purple-400" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" 
                />
              </svg>
            </div>
            <DialogTitle>Connect Your Wallet</DialogTitle>
            <p className="text-center text-gray-400 text-sm mt-2">
              Choose a wallet to connect to CardanoPay
            </p>
          </DialogHeader>
          
          <div className="space-y-3 mt-6">
            {error && (
              <div className="p-4 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                {error}
              </div>
            )}
            
            {availableWallets.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-600/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <p className="text-gray-300 mb-2 font-semibold">
                  No Cardano Wallets Detected
                </p>
                <p className="text-sm text-gray-400">
                  Please install a wallet extension like Nami, Eternl, or Lace
                </p>
              </div>
            ) : (
              <div className="grid gap-3">
                {availableWallets.map((wallet, index) => (
                  <button
                    key={wallet.name}
                    className="w-full p-4 rounded-xl bg-purple-600/5 border-2 border-purple-500/20 hover:border-purple-500/50 hover:bg-purple-600/10 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group hover:scale-[1.02] active:scale-[0.98]"
                    onClick={() => !isConnecting && handleConnect(wallet.name)}
                    disabled={isConnecting}
                    style={{
                      animation: `slideUp 0.3s ease-out ${index * 0.1}s both`
                    }}
                  >
                    <div className="flex items-center gap-4">
                      {wallet.icon && (
                        <div className="w-12 h-12 rounded-xl bg-purple-600/10 flex items-center justify-center flex-shrink-0 group-hover:bg-purple-600/20 transition-colors">
                          <img src={wallet.icon} alt={wallet.name} className="w-8 h-8" />
                        </div>
                      )}
                      <div className="flex-1 text-left">
                        <div className="font-semibold capitalize text-white text-lg">{wallet.name}</div>
                        <div className="text-sm text-gray-400">
                          API v{wallet.apiVersion}
                        </div>
                      </div>
                      {isConnecting ? (
                        <div className="flex items-center gap-2 text-purple-400">
                          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span className="text-sm">Connecting...</span>
                        </div>
                      ) : (
                        <svg className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="mt-6 pt-6 border-t border-purple-500/20">
            <p className="text-center text-xs text-gray-500">
              By connecting, you agree to CardanoPay's Terms of Service
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
