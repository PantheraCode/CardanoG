'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { useWalletStore } from '@/stores/wallet-store';
import { apiClient } from '@/lib/api-client';

interface BalanceResponse {
  address: string;
  balances: {
    ada: string;
    lovelace: string;
    assets: Array<{
      unit: string;
      quantity: string;
      name?: string;
      symbol?: string;
    }>;
  };
  usdEquivalent?: {
    ada: string;
    total: string;
  };
}

export function useBalance() {
  const { token } = useAuthStore();
  const { address, isConnected } = useWalletStore();

  return useQuery<BalanceResponse>({
    queryKey: ['balance', address],
    queryFn: async () => {
      if (!token || !address) {
        throw new Error('Not authenticated');
      }
      return apiClient.get<BalanceResponse>(`/api/payments/balance`, token);
    },
    enabled: isConnected && !!token && !!address,
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    staleTime: 20000, // Consider data stale after 20 seconds
  });
}
