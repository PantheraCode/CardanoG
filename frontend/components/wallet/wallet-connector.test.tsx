import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WalletConnector } from './wallet-connector';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';
import { useWalletAuth } from '@/hooks/use-wallet-auth';

// Mock the stores and hooks
vi.mock('@/stores/wallet-store');
vi.mock('@/stores/auth-store');
vi.mock('@/hooks/use-wallet-auth');

describe('WalletConnector', () => {
  const mockConnect = vi.fn();
  const mockDisconnect = vi.fn();
  const mockLogout = vi.fn();
  const mockAuthenticate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementations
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
  });

  it('should render connect button when wallet is not connected', () => {
    render(<WalletConnector />);
    
    const connectButton = screen.getByRole('button', { name: /connect wallet/i });
    expect(connectButton).toBeDefined();
  });

  it('should open wallet selection modal when connect button is clicked', async () => {
    render(<WalletConnector />);
    
    const connectButton = screen.getByRole('button', { name: /connect wallet/i });
    fireEvent.click(connectButton);

    await waitFor(() => {
      expect(screen.getByText('Connect Wallet')).toBeDefined();
      expect(screen.getByText(/choose a wallet to connect/i)).toBeDefined();
    });
  });

  it('should display available wallets in modal', async () => {
    render(<WalletConnector />);
    
    const connectButton = screen.getByRole('button', { name: /connect wallet/i });
    fireEvent.click(connectButton);

    await waitFor(() => {
      expect(screen.getByText('Nami')).toBeDefined();
      expect(screen.getByText('Eternl')).toBeDefined();
      expect(screen.getByText('Lace')).toBeDefined();
      expect(screen.getByText('Flint')).toBeDefined();
    });
  });

  it('should show disconnect button when wallet is connected', () => {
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

    render(<WalletConnector />);
    
    const disconnectButton = screen.getByRole('button', { name: /disconnect wallet/i });
    expect(disconnectButton).toBeDefined();
  });

  it('should call disconnect and logout when disconnect button is clicked', async () => {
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

    render(<WalletConnector />);
    
    const disconnectButton = screen.getByRole('button', { name: /disconnect wallet/i });
    fireEvent.click(disconnectButton);

    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalled();
      expect(mockDisconnect).toHaveBeenCalled();
    });
  });

  it('should display formatted address when connected', () => {
    const longAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
    
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: { name: 'Nami', icon: '🦎', api: {} as any },
      address: longAddress,
      isConnected: true,
      isConnecting: false,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: 'nami',
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    render(<WalletConnector />);
    
    // Should show truncated address
    const formattedAddress = `${longAddress.slice(0, 8)}...${longAddress.slice(-6)}`;
    expect(screen.getByText(formattedAddress)).toBeDefined();
  });

  it('should show authenticated indicator when authenticated', () => {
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

    render(<WalletConnector />);
    
    const authenticatedIcon = screen.getByLabelText('Authenticated');
    expect(authenticatedIcon).toBeDefined();
  });

  it('should disable connect button when connecting', () => {
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: null,
      address: null,
      isConnected: false,
      isConnecting: true,
      connect: mockConnect,
      disconnect: mockDisconnect,
      balance: null,
      preferredWallet: null,
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    render(<WalletConnector />);
    
    const connectButton = screen.getByRole('button', { name: /connecting/i });
    expect(connectButton).toHaveProperty('disabled', true);
  });

  it('should disable connect button when authenticating', () => {
    vi.mocked(useWalletAuth).mockReturnValue({
      authenticate: mockAuthenticate,
      isAuthenticating: true,
      isAuthenticated: false,
      error: null,
    });

    render(<WalletConnector />);
    
    const connectButton = screen.getByRole('button', { name: /authenticating/i });
    expect(connectButton).toHaveProperty('disabled', true);
  });
});
