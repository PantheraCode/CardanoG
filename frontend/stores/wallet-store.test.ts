import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useWalletStore } from './wallet-store';
import { useNotificationStore } from './notification-store';

// Mock notification store
vi.mock('./notification-store', () => ({
  useNotificationStore: {
    getState: vi.fn(() => ({
      addNotification: vi.fn(),
    })),
  },
}));

describe('WalletStore', () => {
  const mockWalletApi = {
    name: 'Nami',
    icon: '🦎',
    apiVersion: '1.0.0',
    enable: vi.fn(),
    isEnabled: vi.fn(),
  };

  const mockEnabledApi = {
    getNetworkId: vi.fn().mockResolvedValue(0),
    getUtxos: vi.fn().mockResolvedValue([]),
    getBalance: vi.fn().mockResolvedValue('0x5f5e100'), // 100 ADA in hex
    getUsedAddresses: vi.fn().mockResolvedValue(['addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp']),
    getUnusedAddresses: vi.fn().mockResolvedValue([]),
    getChangeAddress: vi.fn().mockResolvedValue('addr_test1...'),
    getRewardAddresses: vi.fn().mockResolvedValue([]),
    signTx: vi.fn(),
    signData: vi.fn(),
    submitTx: vi.fn(),
  };

  beforeEach(() => {
    // Reset store state
    useWalletStore.setState({
      wallet: null,
      address: null,
      balance: null,
      isConnected: false,
      isConnecting: false,
      preferredWallet: null,
    });

    // Setup window.cardano mock
    (global as any).window = {
      cardano: {
        nami: mockWalletApi,
      },
    };

    mockWalletApi.enable.mockResolvedValue(mockEnabledApi);
    mockWalletApi.isEnabled.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useWalletStore.getState();
    
    expect(state.wallet).toBeNull();
    expect(state.address).toBeNull();
    expect(state.balance).toBeNull();
    expect(state.isConnected).toBe(false);
    expect(state.isConnecting).toBe(false);
    expect(state.preferredWallet).toBeNull();
  });

  it('should connect to wallet successfully', async () => {
    const { connect } = useWalletStore.getState();
    
    await connect('nami');
    
    const state = useWalletStore.getState();
    expect(state.isConnected).toBe(true);
    expect(state.wallet).toBeDefined();
    expect(state.wallet?.name).toBe('Nami');
    expect(state.address).toBe('addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp');
    expect(state.preferredWallet).toBe('nami');
  });

  it('should set isConnecting to true during connection', async () => {
    const { connect } = useWalletStore.getState();
    
    const connectPromise = connect('nami');
    
    // Check state during connection
    let state = useWalletStore.getState();
    expect(state.isConnecting).toBe(true);
    
    await connectPromise;
    
    // Check state after connection
    state = useWalletStore.getState();
    expect(state.isConnecting).toBe(false);
  });

  it('should convert hex balance to ADA correctly', async () => {
    const { connect } = useWalletStore.getState();
    
    await connect('nami');
    
    const state = useWalletStore.getState();
    expect(state.balance?.ada).toBe('100.000000');
  });

  it('should throw error when wallet is not found', async () => {
    const { connect } = useWalletStore.getState();
    
    await expect(connect('unknown')).rejects.toThrow(/wallet unknown not found/i);
  });

  it('should throw error when no addresses found', async () => {
    mockEnabledApi.getUsedAddresses.mockResolvedValue([]);
    mockEnabledApi.getUnusedAddresses.mockResolvedValue([]);
    
    const { connect } = useWalletStore.getState();
    
    await expect(connect('nami')).rejects.toThrow(/no addresses found/i);
  });

  it('should disconnect wallet', () => {
    // First connect
    useWalletStore.setState({
      wallet: { name: 'Nami', icon: '🦎', api: mockEnabledApi },
      address: 'addr_test1...',
      balance: { ada: '100.000000', assets: {} },
      isConnected: true,
      preferredWallet: 'nami',
    });
    
    const { disconnect } = useWalletStore.getState();
    disconnect();
    
    const state = useWalletStore.getState();
    expect(state.wallet).toBeNull();
    expect(state.address).toBeNull();
    expect(state.balance).toBeNull();
    expect(state.isConnected).toBe(false);
    expect(state.preferredWallet).toBeNull();
  });

  it('should refresh balance', async () => {
    // Setup connected state
    useWalletStore.setState({
      wallet: { name: 'Nami', icon: '🦎', api: mockEnabledApi },
      address: 'addr_test1...',
      balance: { ada: '100.000000', assets: {} },
      isConnected: true,
    });
    
    // Change balance
    mockEnabledApi.getBalance.mockResolvedValue('0xbebc200'); // 200 ADA in hex
    
    const { refreshBalance } = useWalletStore.getState();
    await refreshBalance();
    
    const state = useWalletStore.getState();
    expect(state.balance?.ada).toBe('200.000000');
  });

  it('should not refresh balance when wallet is not connected', async () => {
    const { refreshBalance } = useWalletStore.getState();
    await refreshBalance();
    
    expect(mockEnabledApi.getBalance).not.toHaveBeenCalled();
  });

  it('should handle refresh balance errors gracefully', async () => {
    useWalletStore.setState({
      wallet: { name: 'Nami', icon: '🦎', api: mockEnabledApi },
      address: 'addr_test1...',
      balance: { ada: '100.000000', assets: {} },
      isConnected: true,
    });
    
    mockEnabledApi.getBalance.mockRejectedValue(new Error('Network error'));
    
    const { refreshBalance } = useWalletStore.getState();
    
    // Should not throw
    await expect(refreshBalance()).resolves.toBeUndefined();
  });

  it('should auto-reconnect with preferred wallet', async () => {
    // Reset mocks to ensure addresses are available
    mockEnabledApi.getUsedAddresses.mockResolvedValue(['addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp']);
    mockEnabledApi.getUnusedAddresses.mockResolvedValue([]);
    
    useWalletStore.setState({
      preferredWallet: 'nami',
    });
    
    const { autoReconnect } = useWalletStore.getState();
    await autoReconnect();
    
    const state = useWalletStore.getState();
    expect(state.isConnected).toBe(true);
    expect(state.wallet?.name).toBe('Nami');
  });

  it('should not auto-reconnect when no preferred wallet', async () => {
    const { autoReconnect } = useWalletStore.getState();
    await autoReconnect();
    
    const state = useWalletStore.getState();
    expect(state.isConnected).toBe(false);
  });

  it('should not auto-reconnect when wallet is not enabled', async () => {
    mockWalletApi.isEnabled.mockResolvedValue(false);
    
    useWalletStore.setState({
      preferredWallet: 'nami',
    });
    
    const { autoReconnect } = useWalletStore.getState();
    await autoReconnect();
    
    const state = useWalletStore.getState();
    expect(state.isConnected).toBe(false);
  });

  it('should add success notification on connect', async () => {
    // Reset mocks to ensure addresses are available
    mockEnabledApi.getUsedAddresses.mockResolvedValue(['addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp']);
    mockEnabledApi.getUnusedAddresses.mockResolvedValue([]);
    
    const mockAddNotification = vi.fn();
    vi.mocked(useNotificationStore.getState).mockReturnValue({
      addNotification: mockAddNotification,
    } as any);
    
    const { connect } = useWalletStore.getState();
    await connect('nami');
    
    expect(mockAddNotification).toHaveBeenCalledWith(
      'success',
      'Wallet Connected',
      expect.stringContaining('Successfully connected'),
      5000
    );
  });

  it('should add error notification on connect failure', async () => {
    const mockAddNotification = vi.fn();
    vi.mocked(useNotificationStore.getState).mockReturnValue({
      addNotification: mockAddNotification,
    } as any);
    
    mockWalletApi.enable.mockRejectedValue(new Error('User rejected'));
    
    const { connect } = useWalletStore.getState();
    
    try {
      await connect('nami');
    } catch {
      // Expected to throw
    }
    
    expect(mockAddNotification).toHaveBeenCalledWith(
      'error',
      'Wallet Connection Failed',
      expect.stringContaining('User rejected'),
      7000
    );
  });
});
