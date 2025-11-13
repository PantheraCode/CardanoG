import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWalletAuth } from './use-wallet-auth';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';
import { authService } from '@/lib/auth-service';

// Mock dependencies
vi.mock('@/stores/wallet-store');
vi.mock('@/stores/auth-store');
vi.mock('@/lib/auth-service');

describe('useWalletAuth', () => {
  const mockWallet = {
    name: 'Nami',
    icon: '🦎',
    api: {
      signData: vi.fn(),
    } as any,
  };

  const mockAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: mockWallet,
      address: mockAddress,
      isConnected: true,
      isConnecting: false,
      balance: null,
      preferredWallet: 'nami',
      connect: vi.fn(),
      disconnect: vi.fn(),
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useWalletAuth());
    
    expect(result.current.isAuthenticating).toBe(false);
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should authenticate successfully', async () => {
    const mockLogin = vi.fn();
    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
      login: mockLogin,
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(authService.getChallenge).mockResolvedValue({
      challenge: 'challenge123',
    });

    mockWallet.api.signData.mockResolvedValue({
      signature: 'signature123',
      key: 'key123',
    });

    const { result } = renderHook(() => useWalletAuth());
    
    await result.current.authenticate();
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith(
        mockAddress,
        'signature123',
        'key123',
        'challenge123'
      );
    });
  });

  it('should set error when wallet is not connected', async () => {
    vi.mocked(useWalletStore).mockReturnValue({
      wallet: null,
      address: null,
      isConnected: false,
      isConnecting: false,
      balance: null,
      preferredWallet: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    const { result } = renderHook(() => useWalletAuth());
    
    await result.current.authenticate();
    
    expect(result.current.error).toBe('Please connect your wallet first');
  });

  it('should handle challenge generation failure', async () => {
    vi.mocked(authService.getChallenge).mockRejectedValue(
      new Error('Failed to generate challenge')
    );

    const { result } = renderHook(() => useWalletAuth());
    
    await expect(result.current.authenticate()).rejects.toThrow(
      'Failed to generate challenge'
    );
    
    expect(result.current.error).toBe('Failed to generate challenge');
  });

  it('should handle signature failure', async () => {
    vi.mocked(authService.getChallenge).mockResolvedValue({
      challenge: 'challenge123',
    });

    mockWallet.api.signData.mockRejectedValue(new Error('User rejected'));

    const { result } = renderHook(() => useWalletAuth());
    
    await expect(result.current.authenticate()).rejects.toThrow('User rejected');
    
    expect(result.current.error).toBe('User rejected');
  });

  it('should handle login failure', async () => {
    const mockLogin = vi.fn().mockRejectedValue(new Error('Invalid signature'));
    
    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
      login: mockLogin,
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(authService.getChallenge).mockResolvedValue({
      challenge: 'challenge123',
    });

    mockWallet.api.signData.mockResolvedValue({
      signature: 'signature123',
      key: 'key123',
    });

    const { result } = renderHook(() => useWalletAuth());
    
    await expect(result.current.authenticate()).rejects.toThrow('Invalid signature');
    
    expect(result.current.error).toBe('Invalid signature');
  });

  it('should clear error on successful authentication', async () => {
    const mockLogin = vi.fn();
    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
      login: mockLogin,
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(authService.getChallenge).mockResolvedValue({
      challenge: 'challenge123',
    });

    mockWallet.api.signData.mockResolvedValue({
      signature: 'signature123',
      key: 'key123',
    });

    const { result } = renderHook(() => useWalletAuth());
    
    // Set an error first
    await result.current.authenticate().catch(() => {});
    
    // Try again successfully
    await result.current.authenticate();
    
    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });
  });

  it('should return isAuthenticating from auth store', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: true,
      login: vi.fn(),
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    const { result } = renderHook(() => useWalletAuth());
    
    expect(result.current.isAuthenticating).toBe(true);
  });

  it('should return isAuthenticated from auth store', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      user: { id: '1', walletAddress: mockAddress, role: 'USER' },
      token: 'token',
      refreshToken: 'refresh',
      isAuthenticated: true,
      isAuthenticating: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    const { result } = renderHook(() => useWalletAuth());
    
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('should call getChallenge with correct address', async () => {
    const mockLogin = vi.fn();
    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
      login: mockLogin,
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(authService.getChallenge).mockResolvedValue({
      challenge: 'challenge123',
    });

    mockWallet.api.signData.mockResolvedValue({
      signature: 'signature123',
      key: 'key123',
    });

    const { result } = renderHook(() => useWalletAuth());
    
    await result.current.authenticate();
    
    expect(authService.getChallenge).toHaveBeenCalledWith(mockAddress);
  });

  it('should call signData with correct parameters', async () => {
    const mockLogin = vi.fn();
    vi.mocked(useAuthStore).mockReturnValue({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
      login: mockLogin,
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(authService.getChallenge).mockResolvedValue({
      challenge: 'challenge123',
    });

    mockWallet.api.signData.mockResolvedValue({
      signature: 'signature123',
      key: 'key123',
    });

    const { result } = renderHook(() => useWalletAuth());
    
    await result.current.authenticate();
    
    expect(mockWallet.api.signData).toHaveBeenCalledWith(mockAddress, 'challenge123');
  });
});
