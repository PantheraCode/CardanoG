import { useState } from 'react';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';
import { authService } from '@/lib/auth-service';

export function useWalletAuth() {
  const { wallet, address, isConnected } = useWalletStore();
  const { login, isAuthenticating, isAuthenticated } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  const authenticate = async () => {
    if (!wallet || !address || !isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    setError(null);

    try {
      // Step 1: Get challenge from backend
      const { challenge } = await authService.getChallenge(address);

      // Step 2: Sign challenge with wallet
      const signResult = await wallet.api.signData(address, challenge);

      // Step 3: Verify signature with backend and get JWT tokens
      await login(address, signResult.signature, signResult.key, challenge);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
      setError(errorMessage);
      throw err;
    }
  };

  return {
    authenticate,
    isAuthenticating,
    isAuthenticated,
    error,
  };
}
