/**
 * Test wallet configurations for Cardano Preview testnet
 * These are mock wallets for E2E testing purposes
 */

export interface TestWallet {
  name: string;
  address: string;
  mnemonic?: string;
  publicKey?: string;
  privateKey?: string;
}

/**
 * Test wallets for different user roles
 * Note: These should be actual testnet wallets with test ADA
 * In a real implementation, these would be generated or loaded from secure storage
 */
export const testWallets = {
  // Primary test wallet for general operations
  user1: {
    name: 'Test User 1',
    address: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
    mnemonic:
      'test wallet mnemonic seed phrase for user 1 - replace with actual testnet wallet',
  } as TestWallet,

  // Secondary test wallet for multi-sig operations
  user2: {
    name: 'Test User 2',
    address: 'addr_test1qpw0djgj0x59ngrjvqthn7enhvruxnsavsw5th63la3mjel3tkc974sr23jmlzgq5zda4gtv8k9cy38756r9y3qgmkqqjz6aa7',
    mnemonic:
      'test wallet mnemonic seed phrase for user 2 - replace with actual testnet wallet',
  } as TestWallet,

  // Third test wallet for treasury operations
  user3: {
    name: 'Test User 3',
    address: 'addr_test1qr5c3y8jlk3h7x9p2m4n6b8v0c1x3z5a7s9d1f3g5h7j9k2l4m6n8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6j8k',
    mnemonic:
      'test wallet mnemonic seed phrase for user 3 - replace with actual testnet wallet',
  } as TestWallet,

  // Company wallet for payroll operations
  company: {
    name: 'Test Company',
    address: 'addr_test1qzx0mnpquavtl0fg0zr4u3vunxg8qd3mkz3tuvn7rvnuhsf7r8qya9jt0w4l4sr7p56qsvl4kdmmfuc6pn7c7yaq2s3s4qqfvf',
    mnemonic:
      'test wallet mnemonic seed phrase for company - replace with actual testnet wallet',
  } as TestWallet,

  // Employee wallets for payroll testing
  employee1: {
    name: 'Employee 1',
    address: 'addr_test1qr3w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i8j0k2l4m6n',
    mnemonic:
      'test wallet mnemonic seed phrase for employee 1 - replace with actual testnet wallet',
  } as TestWallet,

  employee2: {
    name: 'Employee 2',
    address: 'addr_test1qp8q0r2s4t6u8v0w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i',
    mnemonic:
      'test wallet mnemonic seed phrase for employee 2 - replace with actual testnet wallet',
  } as TestWallet,
};

/**
 * Mock CIP-30 wallet API for testing
 * This simulates the wallet extension API that would be injected by browser wallets
 */
export class MockCIP30Wallet {
  private wallet: TestWallet;

  constructor(wallet: TestWallet) {
    this.wallet = wallet;
  }

  async enable() {
    return {
      getNetworkId: async () => 0, // Preview testnet
      getUtxos: async () => [],
      getBalance: async () => '10000000000', // 10,000 ADA in lovelace
      getUsedAddresses: async () => [this.wallet.address],
      getUnusedAddresses: async () => [],
      getChangeAddress: async () => this.wallet.address,
      getRewardAddresses: async () => [],
      signTx: async (tx: string) => {
        // Mock signature - in real tests this would use actual signing
        return `signed_${tx}`;
      },
      signData: async (address: string, payload: string) => {
        // Mock signature for authentication
        return {
          signature: `mock_signature_${payload}`,
          key: 'mock_key',
        };
      },
      submitTx: async (tx: string) => {
        // Mock transaction submission
        return `mock_tx_hash_${Date.now()}`;
      },
    };
  }

  async isEnabled() {
    return true;
  }

  get name() {
    return this.wallet.name;
  }

  get icon() {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+PC9zdmc+';
  }

  get apiVersion() {
    return '0.1.0';
  }
}

/**
 * Inject mock wallet into browser context for testing
 */
export function injectMockWallet(page: any, wallet: TestWallet) {
  const mockWallet = new MockCIP30Wallet(wallet);

  return page.addInitScript((walletData: any) => {
    // @ts-ignore
    window.cardano = window.cardano || {};
    // @ts-ignore
    window.cardano.nami = {
      name: walletData.name,
      icon: walletData.icon,
      apiVersion: walletData.apiVersion,
      enable: async () => walletData.api,
      isEnabled: async () => true,
    };
  }, {
    name: mockWallet.name,
    icon: mockWallet.icon,
    apiVersion: mockWallet.apiVersion,
    api: {
      getNetworkId: 0,
      address: wallet.address,
    },
  });
}
