'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { useWalletStore } from '@/stores/wallet-store';
import { useNotificationStore } from '@/stores/notification-store';
import { apiClient } from '@/lib/api-client';

interface EstimateFeeRequest {
  recipient: string;
  amount: string;
  asset: string;
}

interface EstimateFeeResponse {
  fee: {
    lovelace: string;
    ada: string;
    usd: string | null;
  };
  amount: {
    value: string;
    asset: string;
  };
  estimatedAt: string;
}

interface SendPaymentRequest {
  recipient: string;
  amount: string;
  asset: string;
  metadata?: Record<string, any>;
}

interface SendPaymentResponse {
  transactionId: string;
  unsignedTx: string;
  fee: {
    lovelace: string;
    ada: string;
  };
  amount: {
    value: string;
    asset: string;
  };
  recipient: string;
}

export function useEstimateFee(request: EstimateFeeRequest | null) {
  const { token } = useAuthStore();

  return useQuery<EstimateFeeResponse>({
    queryKey: ['estimate-fee', request],
    queryFn: async () => {
      if (!token || !request) {
        throw new Error('Missing required data');
      }
      return apiClient.post<EstimateFeeResponse>('/api/payments/estimate', request, token);
    },
    enabled: !!token && !!request && !!request.recipient && !!request.amount,
    staleTime: 60000, // Consider estimate stale after 60 seconds
    retry: 1,
  });
}

interface SendPaymentContext {
  previousTransactions: unknown;
  previousBalance: unknown;
}

export function useSendPayment() {
  const { token } = useAuthStore();
  const { wallet, address } = useWalletStore();
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation<SendPaymentResponse, Error, SendPaymentRequest, SendPaymentContext>({
    mutationFn: async (request) => {
      if (!token) {
        throw new Error('Not authenticated');
      }
      if (!wallet) {
        throw new Error('Wallet not connected');
      }

      // Step 1: Build unsigned transaction
      const response = await apiClient.post<SendPaymentResponse>(
        '/api/payments/send',
        request,
        token
      );

      // Step 2: Sign transaction with wallet
      const signedTx = await wallet.api.signTx(response.unsignedTx, false);

      // Step 3: Submit signed transaction
      await apiClient.post<void>(
        '/api/payments/submit',
        {
          transactionId: response.transactionId,
          signedTx,
        },
        token
      );

      return response;
    },
    onMutate: async (request) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['transactions'] });
      await queryClient.cancelQueries({ queryKey: ['balance', address] });

      // Snapshot the previous values
      const previousTransactions = queryClient.getQueryData(['transactions']);
      const previousBalance = queryClient.getQueryData(['balance', address]);

      // Optimistically add the pending transaction
      const optimisticTransaction = {
        id: `temp-${Date.now()}`,
        txHash: '',
        type: 'PAYMENT' as const,
        status: 'PENDING' as const,
        amount: request.amount,
        asset: request.asset,
        from: address || '',
        to: request.recipient,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData(['transactions'], (old: any) => {
        if (!old) return { transactions: [optimisticTransaction], pagination: {} };
        return {
          ...old,
          transactions: [optimisticTransaction, ...old.transactions],
        };
      });

      // Optimistically update balance (subtract amount + estimated fee)
      queryClient.setQueryData(['balance', address], (old: any) => {
        if (!old) return old;
        const amountInLovelace = request.asset === 'ADA' 
          ? BigInt(parseFloat(request.amount) * 1_000_000)
          : 0n;
        const estimatedFee = 200000n; // ~0.2 ADA estimated fee
        const newLovelace = BigInt(old.lovelace) - amountInLovelace - estimatedFee;
        
        return {
          ...old,
          lovelace: newLovelace.toString(),
          ada: (Number(newLovelace) / 1_000_000).toFixed(6),
        };
      });

      return { previousTransactions, previousBalance };
    },
    onError: (err, _variables, context) => {
      // Rollback to previous state on error
      if (context?.previousTransactions) {
        queryClient.setQueryData(['transactions'], context.previousTransactions);
      }
      if (context?.previousBalance) {
        queryClient.setQueryData(['balance', address], context.previousBalance);
      }

      // Show error notification
      addNotification(
        'error',
        'Payment Failed',
        err.message || 'Failed to submit payment. Please try again.',
        7000
      );
    },
    onSuccess: (data, variables) => {
      // Update the optimistic transaction with real data
      queryClient.setQueryData(['transactions'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          transactions: old.transactions.map((tx: any) =>
            tx.id.startsWith('temp-')
              ? {
                  ...tx,
                  id: data.transactionId,
                  status: 'SUBMITTED' as const,
                }
              : tx
          ),
        };
      });

      // Show success notification
      addNotification(
        'success',
        'Payment Submitted',
        `Payment of ${variables.amount} ${variables.asset} to ${variables.recipient.substring(0, 12)}... has been submitted.`,
        5000
      );
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['balance', address] });
    },
  });
}

export function useBalance() {
  const { token, isAuthenticated } = useAuthStore();
  const { address } = useWalletStore();

  return useQuery({
    queryKey: ['balance', address],
    queryFn: async () => {
      if (!token || !address) {
        throw new Error('Not authenticated');
      }
      return apiClient.get<{
        lovelace: string;
        ada: string;
        assets: Array<{ asset: string; quantity: string; name?: string }>;
      }>(`/api/wallet/balance`, token);
    },
    enabled: isAuthenticated && !!token && !!address,
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}
