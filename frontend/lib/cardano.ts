/**
 * Cardano wallet utilities
 * Handles CIP-30 wallet detection and connection
 */

export interface CardanoWallet {
  name: string;
  icon: string;
  apiVersion: string;
  enable(): Promise<WalletAPI>;
  isEnabled(): Promise<boolean>;
}

export interface WalletAPI {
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

declare global {
  interface Window {
    cardano?: {
      [key: string]: CardanoWallet;
    };
  }
}

/**
 * Get all available Cardano wallets
 */
export function getAvailableWallets(): CardanoWallet[] {
  if (typeof window === 'undefined' || !window.cardano) {
    return [];
  }

  const wallets: CardanoWallet[] = [];
  const knownWallets = ['nami', 'eternl', 'flint', 'lace', 'typhon', 'gerowallet', 'nufi'];

  for (const walletName of knownWallets) {
    if (window.cardano[walletName]) {
      wallets.push(window.cardano[walletName]);
    }
  }

  return wallets;
}

/**
 * Connect to a specific wallet
 */
export async function connectWallet(walletName: string): Promise<WalletAPI> {
  if (typeof window === 'undefined' || !window.cardano) {
    throw new Error('Cardano wallets not available');
  }

  const wallet = window.cardano[walletName];
  if (!wallet) {
    throw new Error(`Wallet ${walletName} not found`);
  }

  try {
    const api = await wallet.enable();
    return api;
  } catch (error) {
    throw new Error(`Failed to connect to ${walletName}: ${error}`);
  }
}

/**
 * Get wallet address in bech32 format
 */
export async function getWalletAddress(api: WalletAPI): Promise<string> {
  const addresses = await api.getUsedAddresses();
  if (addresses.length === 0) {
    const unusedAddresses = await api.getUnusedAddresses();
    if (unusedAddresses.length === 0) {
      throw new Error('No addresses found in wallet');
    }
    return hexToBech32(unusedAddresses[0]);
  }
  return hexToBech32(addresses[0]);
}

/**
 * Convert hex address to bech32
 */
function hexToBech32(hex: string): string {
  // This is a simplified version - in production use @emurgo/cardano-serialization-lib-browser
  return hex; // For now, return as-is
}

/**
 * Get wallet balance in lovelace
 */
export async function getWalletBalance(api: WalletAPI): Promise<bigint> {
  const balanceHex = await api.getBalance();
  return BigInt(balanceHex);
}

/**
 * Convert lovelace to ADA
 */
export function lovelaceToAda(lovelace: bigint): string {
  const ada = Number(lovelace) / 1_000_000;
  return ada.toFixed(6);
}

/**
 * Convert ADA to lovelace
 */
export function adaToLovelace(ada: number): bigint {
  return BigInt(Math.floor(ada * 1_000_000));
}
