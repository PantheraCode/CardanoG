import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WalletAPI } from '../lib/cardano';

interface WalletState {
  // State
  isConnected: boolean;
  walletName: string | null;
  address: string | null;
  balance: string | null;
  api: WalletAPI | null;

  // Actions
  connect: (walletName: string, api: WalletAPI, address: string) => void;
  disconnect: () => void;
  updateBalance: (balance: string) => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      // Initial state
      isConnected: false,
      walletName: null,
      address: null,
      balance: null,
      api: null,

      // Actions
      connect: (walletName, api, address) =>
        set({
          isConnected: true,
          walletName,
          api,
          address,
        }),

      disconnect: () =>
        set({
          isConnected: false,
          walletName: null,
          api: null,
          address: null,
          balance: null,
        }),

      updateBalance: (balance) => set({ balance }),
    }),
    {
      name: 'wallet-storage',
      partialize: (state) => ({
        walletName: state.walletName,
        // Don't persist API or sensitive data
      }),
    }
  )
);
