import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '@/lib/auth-service';
import { useNotificationStore } from './notification-store';

interface User {
  id: string;
  walletAddress: string;
  role: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  login: (walletAddress: string, signature: string, key: string, challenge: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthenticating: false,

      login: async (walletAddress: string, signature: string, key: string, challenge: string) => {
        set({ isAuthenticating: true });
        try {
          // Verify signature with backend
          const response = await authService.verifySignature(
            walletAddress,
            signature,
            key,
            challenge
          );

          // Store tokens and user info
          set({
            user: response.user,
            token: response.accessToken,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isAuthenticating: false,
          });

          // Show success notification
          useNotificationStore.getState().addNotification(
            'success',
            'Authentication Successful',
            `Welcome! Connected as ${walletAddress.substring(0, 12)}...`,
            5000
          );
        } catch (error) {
          console.error('Authentication failed:', error);
          set({ isAuthenticating: false });

          // Show error notification
          useNotificationStore.getState().addNotification(
            'error',
            'Authentication Failed',
            error instanceof Error ? error.message : 'Failed to authenticate. Please try again.',
            7000
          );
          throw error;
        }
      },

      logout: async () => {
        const { token } = get();
        
        try {
          // Revoke tokens on backend
          if (token) {
            await authService.logout(token);
          }
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          // Clear local state regardless of backend response
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
          });

          // Show info notification
          useNotificationStore.getState().addNotification(
            'info',
            'Logged Out',
            'You have been successfully logged out.',
            3000
          );
        }
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();
        if (!refreshToken) {
          get().logout();
          return;
        }

        try {
          const response = await authService.refreshToken(refreshToken);
          set({ token: response.accessToken });
        } catch (error) {
          console.error('Failed to refresh token:', error);
          get().logout();
        }
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      setToken: (token: string) => {
        set({ token });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    }
  )
);
