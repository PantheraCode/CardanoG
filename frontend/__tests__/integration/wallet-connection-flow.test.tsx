import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WalletConnector } from '@/components/wallet/wallet-connector';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';
import { useWalletAuth } from '@/hooks/use-wallet-auth';

// Mock dependencies
vi.mock('@/stores/wallet-store');
vi.mock('@/stores/auth-store');
vi.mock('@/hooks/use-wallet-auth');

describe('Wallet Connection Flow Integration', () => {
  const mockConnect = vi.fn();
  const mockDisconnect = vi.fn();
  const mockLogout = vi.fn();
  const mockAuthenticate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup window.cardano mock
    (global as any).window = {
      cardano: {
        nami: {
          name: 'Nami',
          icon: '🦎',
          apiVersion: '1.0.0',
        },
      },
    };
  });

  it('should complete full wallet connection and authentication flow', async () => {
    // Initial state - not connected
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: null,
      address: null,
      isConnected: false,
      isConnecting: false,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: null,
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      logout: mockLogout,
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticating: false,
      login: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(useWalletAuth).mockReturnValue({
      authenticate: mockAuthenticate,
      isAuthenticating: false,
      isAuthenticated: false,
      error: null,
    });

    const { rerender } = render(<WalletConnector />);

    // Step 1: Click connect button
    const connectButton = screen.getByRole('button', { name: /connect wallet/i });
    fireEvent.click(connectButton);

    // Step 2: Modal should open with wallet options
    await waitFor(() => {
      expect(screen.getByText('Connect Wallet')).toBeDefined();
      expect(screen.getByText('Nami')).toBeDefined();
    });

    // Step 3: Simulate wallet connection
    mockConnect.mockImplementation(async () => {
      // Update store state after connection
      vi.mocked(useWalletStore).mockReturnValue({
        wallet: { name: 'Nami', icon: '🦎', api: {} as any },
        address: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
        isConnected: true,
        isConnecting: false,
        connect: mockConnect,
        disconnect: mockDisconnect,
        balance: null,
        preferredWallet: 'nami',
        refreshBalance: vi.fn(),
        autoReconnect: vi.fn(),
      });
    });

    // Click on Nami wallet
    const namiButton = screen.getByText('Nami').closest('button');
    fireEvent.click(namiButton!);

    await waitFor(() => {
      expect(mockConnect).toHaveBeenCalledWith('nami');
    });

    // Step 4: Rerender with connected state
    rerender(<WalletConnector />);

    // Step 5: Simulate authentication
    mockAuthenticate.mockImplementation(async () => {
      vi.mocked(useAuthStore).mockReturnValue({
        isAuthenticated: true,
        logout: mockLogout,
        user: { id: '1', walletAddress: 'addr_test1...', role: 'USER' },
        token: 'token',
        refreshToken: 'refresh',
        isAuthenticating: false,
        login: vi.fn(),
        refreshAccessToken: vi.fn(),
        setUser: vi.fn(),
        setToken: vi.fn(),
      });

      vi.mocked(useWalletAuth).mockReturnValue({
        authenticate: mockAuthenticate,
        isAuthenticating: false,
        isAuthenticated: true,
        error: null,
      });
    });

    // Step 6: Rerender with authenticated state
    rerender(<WalletConnector />);

    // Verify final state shows disconnect button
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /disconnect wallet/i })).toBeDefined();
    });
  });

  it('should handle wallet connection error gracefully', async () => {
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: null,
      address: null,
      isConnected: false,
      isConnecting: false,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: null,
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      logout: mockLogout,
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticating: false,
      login: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(useWalletAuth).mockReturnValue({
      authenticate: mockAuthenticate,
      isAuthenticating: false,
      isAuthenticated: false,
      error: null,
    });

    render(<WalletConnector />);

    // Open modal
    const connectButton = screen.getByRole('button', { name: /connect wallet/i });
    fireEvent.click(connectButton);

    await waitFor(() => {
      expect(screen.getByText('Nami')).toBeDefined();
    });

    // Simulate connection error
    mockConnect.mockRejectedValue(new Error('User rejected connection'));

    const namiButton = screen.getByText('Nami').closest('button');
    fireEvent.click(namiButton!);

    await waitFor(() => {
      expect(mockConnect).toHaveBeenCalled();
    });

    // Error should be displayed but app should remain functional
    // User should still be able to try again
    expect(screen.getByText('Connect Wallet')).toBeDefined();
  });

  it('should handle authentication error after wallet connection', async () => {
    // Connected but not authenticated
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: { name: 'Nami', icon: '🦎', api: {} as any },
      address: 'addr_test1...',
      isConnected: true,
      isConnecting: false,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: 'nami',
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      logout: mockLogout,
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticating: false,
      login: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    mockAuthenticate.mockRejectedValue(new Error('Authentication failed'));

    vi.mocked(useWalletAuth).mockReturnValue({
      authenticate: mockAuthenticate,
      isAuthenticating: false,
      isAuthenticated: false,
      error: 'Authentication failed',
    });

    render(<WalletConnector />);

    // Should show disconnect button even if auth failed
    expect(screen.getByRole('button', { name: /disconnect wallet/i })).toBeDefined();
  });

  it('should complete full disconnection flow', async () => {
    // Start with connected and authenticated state
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: { name: 'Nami', icon: '🦎', api: {} as any },
      address: 'addr_test1...',
      isConnected: true,
      isConnecting: false,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: 'nami',
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: true,
      logout: mockLogout,
      user: { id: '1', walletAddress: 'addr_test1...', role: 'USER' },
      token: 'token',
      refreshToken: 'refresh',
      isAuthenticating: false,
      login: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(useWalletAuth).mockReturnValue({
      authenticate: mockAuthenticate,
      isAuthenticating: false,
      isAuthenticated: true,
      error: null,
    });

    const { rerender } = render(<WalletConnector />);

    // Click disconnect
    const disconnectButton = screen.getByRole('button', { name: /disconnect wallet/i });
    fireEvent.click(disconnectButton);

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalled();
      expect(mockDisconnect).toHaveBeenCalled();
    });

    // Update to disconnected state
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: null,
      address: null,
      isConnected: false,
      isConnecting: false,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: null,
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: false,
      logout: mockLogout,
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticating: false,
      login: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    rerender(<WalletConnector />);

    // Should show connect button again
    expect(screen.getByRole('button', { name: /connect wallet/i })).toBeDefined();
  });
});
