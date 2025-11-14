import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
        console.log('Connect called for wallet:', walletName);
        set({ isConnecting: true });
        try {
          const availableWallets = getAvailableWallets();
          console.log('Available wallets:', Object.keys(availableWallets));
          const walletApi = availableWallets[walletName.toLowerCase()];

          if (!walletApi) {
            throw new Error(`Wallet ${walletName} not found. Please install the wallet extension.`);
          }

          console.log('Enabling wallet:', walletName);
          // Enable the wallet
          const enabledApi = await walletApi.enable();
          console.log('Wallet enabled successfully');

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

          console.log('Setting wallet state:', { 
            walletName: wallet.name, 
            address: addressHex.substring(0, 20) + '...', 
            balance: adaBalance 
          });
          
          set({
            wallet,
            address: addressHex,
            balance: { ada: adaBalance, assets: {} },
            isConnected: true,
            isConnecting: false,
            preferredWallet: walletName.toLowerCase(),
          });

          console.log('Wallet connected successfully!');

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
          throw error;
        }
      },

      disconnect: () => {
        set({
          wallet: null,
          address: null,
          balance: null,
          isConnected: false,
          preferredWallet: null,
        });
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
        const { preferredWallet, wallet, isConnecting } = get();
        
        console.log('Auto-reconnect called:', { preferredWallet, hasWallet: !!wallet, isConnecting });
        
        // Don't reconnect if already connecting or no preferred wallet
        if (!preferredWallet || isConnecting) {
          console.log('Skipping auto-reconnect:', { preferredWallet, isConnecting });
          return;
        }
        
        // If wallet object exists, we're already connected
        if (wallet) {
          console.log('Wallet already connected, skipping auto-reconnect');
          return;
        }

        try {
          const availableWallets = getAvailableWallets();
          const walletApi = availableWallets[preferredWallet];

          if (!walletApi) {
            console.log('Wallet extension not found:', preferredWallet);
            return;
          }

          const isEnabled = await walletApi.isEnabled();
          if (isEnabled) {
            console.log('Auto-reconnecting to wallet:', preferredWallet);
            await get().connect(preferredWallet);
          } else {
            console.log('Wallet not enabled:', preferredWallet);
            // Clear preferred wallet if not enabled
            set({ preferredWallet: null });
          }
        } catch (error) {
          console.error('Auto-reconnect failed:', error);
          // Clear preferred wallet on error
          set({ preferredWallet: null });
        }
      },
    }),
    {
      name: 'wallet-storage',
      partialize: (state) => ({
        preferredWallet: state.preferredWallet,
        // Don't persist isConnected - it will be set by autoReconnect
      }),
    }
  )
);
