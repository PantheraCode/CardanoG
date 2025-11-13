'use client';

import { useState, useEffect } from 'react';
import { useWalletStore } from '@/stores/wallet';
import { getAvailableWallets, connectWallet, getWalletAddress, getWalletBalance, lovelaceToAda } from '@/lib/cardano';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';

export function WalletConnector() {
  const { isConnected, walletName, address, balance, connect, disconnect, updateBalance } = useWalletStore();
  const [availableWallets, setAvailableWallets] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for available wallets
    const wallets = getAvailableWallets();
    setAvailableWallets(wallets);

    // Auto-reconnect if previously connected
    if (walletName && !isConnected) {
      handleConnect(walletName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Update balance periodically
    if (isConnected && address) {
      const interval = setInterval(async () => {
        try {
          const api = useWalletStore.getState().api;
          if (api) {
            const bal = await getWalletBalance(api);
            updateBalance(lovelaceToAda(bal));
          }
        } catch (err) {
          console.error('Failed to update balance:', err);
        }
      }, 30000); // Every 30 seconds

      return () => clearInterval(interval);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address]);

  const handleConnect = async (name: string) => {
    setIsConnecting(true);
    setError(null);

    try {
      const api = await connectWallet(name);
      const addr = await getWalletAddress(api);
      const bal = await getWalletBalance(api);

      connect(name, api, addr);
      updateBalance(lovelaceToAda(bal));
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
          <div className="font-semibold text-white text-[15px]">{balance ? `${balance} ADA` : 'Loading...'}</div>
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
        className="px-7 py-3 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-white text-[15px] font-bold hover:shadow-lg hover:shadow-purple-500/50 hover:scale-105 transition-all"
      >
        Connect Wallet
      </button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="glass border border-purple-500/20 bg-black/90 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-display">Connect Your Wallet</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
              {error}
            </div>
          )}
          {availableWallets.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-300 mb-4">
                No Cardano wallets detected
              </p>
              <p className="text-sm text-gray-400">
                Please install a wallet extension like Nami, Eternl, or Lace
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {availableWallets.map((wallet) => (
                <Card
                  key={wallet.name}
                  className="glass p-4 cursor-pointer hover:glass-strong hover:border-purple-500/50 transition-all"
                  onClick={() => !isConnecting && handleConnect(wallet.name)}
                >
                  <div className="flex items-center gap-3">
                    {wallet.icon && (
                      <img src={wallet.icon} alt={wallet.name} className="w-8 h-8" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium capitalize text-white">{wallet.name}</div>
                      <div className="text-sm text-gray-400">
                        API v{wallet.apiVersion}
                      </div>
                    </div>
                    {isConnecting && (
                      <div className="text-sm text-purple-400">Connecting...</div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
