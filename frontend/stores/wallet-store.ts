import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useNotificationStore } from './notification-store';

// CIP-30 Wallet API types
export interface WalletApi {
  enable(): Promise<EnabledWalletApi>;
  isEnabled(): Promise<boolean>;
  name: string;
  icon: string;
  apiVersion: string;
}

export interface EnabledWalletApi {
  getNetworkId(): Promise<number>;
  getUtxos(): Promise<string[] | undefined>;
  getBalance(): Promise<string>;
  getUsedAddresses(): Promise<string[]>;
  getUnusedAddresses(): Promise<string[]>;
  getChangeAddress(): Promise<string>;
  getRewardAddresses(): Promise<string[]>;
  signTx(tx: string, partialSign?: boolean): Promise<string>;
  signData(address: string, payload: string): Promise<{ signature: string; key: string }>;
  submitTx(tx: string): Promise<string>;
}

export interface Wallet {
  name: string;
  icon: string;
  api: EnabledWalletApi;
}

export interface Balance {
  ada: string;
  assets: Record<string, string>;
}

interface WalletStore {
  wallet: Wallet | null;
  address: string | null;
  balance: Balance | null;
  isConnected: boolean;
  isConnecting: boolean;
  preferredWallet: string | null;
  connect: (walletName: string) => Promise<void>;
  disconnect: () => void;
  refreshBalance: () => Promise<void>;
  autoReconnect: () => Promise<void>;
}

// Helper to get available wallets from window.cardano
const getAvailableWallets = (): Record<string, WalletApi> => {
  if (typeof window === 'undefined') return {};
  return (window as any).cardano || {};
};

// Helper to convert hex balance to ADA
const hexToAda = (hex: string): string => {
  try {
    const lovelace = BigInt(hex);
    const ada = Number(lovelace) / 1_000_000;
    return ada.toFixed(6);
  } catch {
    return '0';
  }
};

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      wallet: null,
      address: null,
      balance: null,
      isConnected: false,
      isConnecting: false,
      preferredWallet: null,

      connect: async (walletName: string) => {
        set({ isConnecting: true });
        try {
          const availableWallets = getAvailableWallets();
          const walletApi = availableWallets[walletName.toLowerCase()];

          if (!walletApi) {
            throw new Error(`Wallet ${walletName} not found. Please install the wallet extension.`);
          }

          // Enable the wallet
          const enabledApi = await walletApi.enable();

          // Get the user's address
          const usedAddresses = await enabledApi.getUsedAddresses();
          const unusedAddresses = await enabledApi.getUnusedAddresses();
          const addresses = usedAddresses.length > 0 ? usedAddresses : unusedAddresses;

          if (addresses.length === 0) {
            throw new Error('No addresses found in wallet');
          }

          // Use the first address (in hex format)
          const addressHex = addresses[0];

          // Get balance
          const balanceHex = await enabledApi.getBalance();
          const adaBalance = hexToAda(balanceHex);

          const wallet: Wallet = {
            name: walletApi.name,
            icon: walletApi.icon,
            api: enabledApi,
          };

          set({
            wallet,
            address: addressHex,
            balance: { ada: adaBalance, assets: {} },
            isConnected: true,
            isConnecting: false,
            preferredWallet: walletName.toLowerCase(),
          });

          // Show success notification
          useNotificationStore.getState().addNotification(
            'success',
            'Wallet Connected',
            `Successfully connected to ${walletApi.name}`,
            5000
          );

          // Listen for wallet disconnection
          if (typeof window !== 'undefined') {
            const checkConnection = setInterval(async () => {
              try {
                const isEnabled = await walletApi.isEnabled();
                if (!isEnabled) {
                  clearInterval(checkConnection);
                  get().disconnect();
                }
              } catch {
                clearInterval(checkConnection);
                get().disconnect();
              }
            }, 5000);
          }
        } catch (error) {
          console.error('Failed to connect wallet:', error);
          set({ isConnecting: false });

          // Show error notification
          useNotificationStore.getState().addNotification(
            'error',
            'Wallet Connection Failed',
            error instanceof Error ? error.message : 'Failed to connect wallet. Please try again.',
            7000
          );
          throw error;
        }
      },

      disconnect: () => {
        const wasConnected = get().isConnected;
        
        set({
          wallet: null,
          address: null,
          balance: null,
          isConnected: false,
          preferredWallet: null,
        });

        // Show info notification only if wallet was actually connected
        if (wasConnected) {
          useNotificationStore.getState().addNotification(
            'info',
            'Wallet Disconnected',
            'Your wallet has been disconnected.',
            3000
          );
        }
      },

      refreshBalance: async () => {
        const { wallet } = get();
        if (!wallet) return;

        try {
          const balanceHex = await wallet.api.getBalance();
          const adaBalance = hexToAda(balanceHex);

          set({
            balance: { ada: adaBalance, assets: {} },
          });
        } catch (error) {
          console.error('Failed to refresh balance:', error);
        }
      },

      autoReconnect: async () => {
        const { preferredWallet } = get();
        if (!preferredWallet) return;

        try {
          const availableWallets = getAvailableWallets();
          const walletApi = availableWallets[preferredWallet];

          if (!walletApi) return;

          const isEnabled = await walletApi.isEnabled();
          if (isEnabled) {
            await get().connect(preferredWallet);
          }
        } catch (error) {
          console.error('Auto-reconnect failed:', error);
        }
      },
    }),
    {
      name: 'wallet-storage',
      partialize: (state) => ({
        preferredWallet: state.preferredWallet,
      }),
    }
  )
);
