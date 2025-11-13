import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useAuthStore } from './auth-store';
import { authService } from '@/lib/auth-service';
import { useNotificationStore } from './notification-store';

// Mock dependencies
vi.mock('@/lib/auth-service');
vi.mock('./notification-store', () => ({
  useNotificationStore: {
    getState: vi.fn(() => ({
      addNotification: vi.fn(),
    })),
  },
}));

describe('AuthStore', () => {
  const mockUser = {
    id: 'user123',
    walletAddress: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
    role: 'USER',
  };

  const mockTokens = {
    accessToken: 'access_token_123',
    refreshToken: 'refresh_token_123',
  };

  beforeEach(() => {
    // Reset store state
    useAuthStore.setState({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,
    });

    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useAuthStore.getState();
    
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isAuthenticating).toBe(false);
  });

  it('should login successfully', async () => {
    vi.mocked(authService.verifySignature).mockResolvedValue({
      user: mockUser,
      accessToken: mockTokens.accessToken,
      refreshToken: mockTokens.refreshToken,
    });

    const { login } = useAuthStore.getState();
    
    await login(
      mockUser.walletAddress,
      'signature123',
      'key123',
      'challenge123'
    );
    
    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.token).toBe(mockTokens.accessToken);
    expect(state.refreshToken).toBe(mockTokens.refreshToken);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isAuthenticating).toBe(false);
  });

  it('should set isAuthenticating during login', async () => {
    vi.mocked(authService.verifySignature).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    const { login } = useAuthStore.getState();
    
    const loginPromise = login(
      mockUser.walletAddress,
      'signature123',
      'key123',
      'challenge123'
    );
    
    // Check state during authentication
    let state = useAuthStore.getState();
    expect(state.isAuthenticating).toBe(true);
    
    await loginPromise;
    
    // Check state after authentication
    state = useAuthStore.getState();
    expect(state.isAuthenticating).toBe(false);
  });

  it('should handle login failure', async () => {
    vi.mocked(authService.verifySignature).mockRejectedValue(
      new Error('Invalid signature')
    );

    const { login } = useAuthStore.getState();
    
    await expect(
      login(mockUser.walletAddress, 'bad_signature', 'key123', 'challenge123')
    ).rejects.toThrow('Invalid signature');
    
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isAuthenticating).toBe(false);
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  it('should logout successfully', async () => {
    // Setup authenticated state
    useAuthStore.setState({
      user: mockUser,
      token: mockTokens.accessToken,
      refreshToken: mockTokens.refreshToken,
      isAuthenticated: true,
    });

    vi.mocked(authService.logout).mockResolvedValue();

    const { logout } = useAuthStore.getState();
    await logout();
    
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should clear state even if logout API call fails', async () => {
    useAuthStore.setState({
      user: mockUser,
      token: mockTokens.accessToken,
      refreshToken: mockTokens.refreshToken,
      isAuthenticated: true,
    });

    vi.mocked(authService.logout).mockRejectedValue(new Error('Network error'));

    const { logout } = useAuthStore.getState();
    await logout();
    
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should refresh access token', async () => {
    useAuthStore.setState({
      user: mockUser,
      token: 'old_token',
      refreshToken: mockTokens.refreshToken,
      isAuthenticated: true,
    });

    vi.mocked(authService.refreshToken).mockResolvedValue({
      accessToken: 'new_access_token',
    });

    const { refreshAccessToken } = useAuthStore.getState();
    await refreshAccessToken();
    
    const state = useAuthStore.getState();
    expect(state.token).toBe('new_access_token');
  });

  it('should logout when refresh token is missing', async () => {
    useAuthStore.setState({
      user: mockUser,
      token: 'old_token',
      refreshToken: null,
      isAuthenticated: true,
    });

    const { refreshAccessToken } = useAuthStore.getState();
    await refreshAccessToken();
    
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
  });

  it('should logout when refresh token fails', async () => {
    useAuthStore.setState({
      user: mockUser,
      token: 'old_token',
      refreshToken: mockTokens.refreshToken,
      isAuthenticated: true,
    });

    vi.mocked(authService.refreshToken).mockRejectedValue(
      new Error('Invalid refresh token')
    );

    const { refreshAccessToken } = useAuthStore.getState();
    await refreshAccessToken();
    
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
  });

  it('should set user', () => {
    const { setUser } = useAuthStore.getState();
    setUser(mockUser);
    
    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it('should set token', () => {
    const { setToken } = useAuthStore.getState();
    setToken('new_token');
    
    const state = useAuthStore.getState();
    expect(state.token).toBe('new_token');
  });

  it('should add success notification on login', async () => {
    const mockAddNotification = vi.fn();
    vi.mocked(useNotificationStore.getState).mockReturnValue({
      addNotification: mockAddNotification,
    } as any);

    vi.mocked(authService.verifySignature).mockResolvedValue({
      user: mockUser,
      accessToken: mockTokens.accessToken,
      refreshToken: mockTokens.refreshToken,
    });

    const { login } = useAuthStore.getState();
    await login(mockUser.walletAddress, 'sig', 'key', 'challenge');
    
    expect(mockAddNotification).toHaveBeenCalledWith(
      'success',
      'Authentication Successful',
      expect.stringContaining('Welcome'),
      5000
    );
  });

  it('should add error notification on login failure', async () => {
    const mockAddNotification = vi.fn();
    vi.mocked(useNotificationStore.getState).mockReturnValue({
      addNotification: mockAddNotification,
    } as any);

    vi.mocked(authService.verifySignature).mockRejectedValue(
      new Error('Authentication failed')
    );

    const { login } = useAuthStore.getState();
    
    try {
      await login(mockUser.walletAddress, 'sig', 'key', 'challenge');
    } catch {
      // Expected to throw
    }
    
    expect(mockAddNotification).toHaveBeenCalledWith(
      'error',
      'Authentication Failed',
      expect.stringContaining('Authentication failed'),
      7000
    );
  });

  it('should add info notification on logout', async () => {
    const mockAddNotification = vi.fn();
    vi.mocked(useNotificationStore.getState).mockReturnValue({
      addNotification: mockAddNotification,
    } as any);

    useAuthStore.setState({
      user: mockUser,
      token: mockTokens.accessToken,
      isAuthenticated: true,
    });

    vi.mocked(authService.logout).mockResolvedValue();

    const { logout } = useAuthStore.getState();
    await logout();
    
    expect(mockAddNotification).toHaveBeenCalledWith(
      'info',
      'Logged Out',
      expect.stringContaining('successfully logged out'),
      3000
    );
  });
});
