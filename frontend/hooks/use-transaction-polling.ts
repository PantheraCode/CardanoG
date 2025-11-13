'use client';

import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { useTransactionStore } from '@/stores/transaction-store';
import { useNotificationStore } from '@/stores/notification-store';
import { apiClient } from '@/lib/api-client';
import type { Transaction } from './use-transactions';

interface PendingTransactionsResponse {
  transactions: Transaction[];
}

/**
 * Hook to poll for pending transaction status updates
 * Polls every 10 seconds and updates the transaction store when status changes
 */
export function useTransactionPolling(enabled: boolean = true) {
  const { token, isAuthenticated } = useAuthStore();
  const { updateTransaction } = useTransactionStore();
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();
  const previousStatusesRef = useRef<Map<string, string>>(new Map());

  const { data, isLoading } = useQuery<PendingTransactionsResponse>({
    queryKey: ['pending-transactions'],
    queryFn: async () => {
      if (!token) {
        throw new Error('Not authenticated');
      }
      return apiClient.get<PendingTransactionsResponse>(
        '/api/payments/history?status=PENDING&status=SUBMITTED',
        token
      );
    },
    enabled: enabled && isAuthenticated && !!token,
    refetchInterval: 10000, // Poll every 10 seconds
    refetchIntervalInBackground: true, // Continue polling even when tab is not focused
    staleTime: 0, // Always consider data stale to ensure fresh polling
  });

  useEffect(() => {
    if (!data?.transactions) return;

    const previousStatuses = previousStatusesRef.current;

    data.transactions.forEach((transaction) => {
      const previousStatus = previousStatuses.get(transaction.txHash);

      // Update the transaction store (convert string dates to Date objects)
      updateTransaction(transaction.txHash, {
        status: transaction.status,
        blockHeight: transaction.blockHeight,
        blockTime: transaction.blockTime ? new Date(transaction.blockTime) : undefined,
        updatedAt: new Date(transaction.updatedAt),
      });

      // Check if status changed from pending/submitted to confirmed
      if (
        previousStatus &&
        (previousStatus === 'PENDING' || previousStatus === 'SUBMITTED') &&
        transaction.status === 'CONFIRMED'
      ) {
        // Show success notification
        addNotification(
          'success',
          'Transaction Confirmed',
          `Transaction ${transaction.txHash.substring(0, 8)}... has been confirmed on the blockchain.`,
          7000
        );

        // Invalidate related queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
        queryClient.invalidateQueries({ queryKey: ['balance'] });
      }

      // Check if status changed to failed
      if (
        previousStatus &&
        previousStatus !== 'FAILED' &&
        transaction.status === 'FAILED'
      ) {
        addNotification(
          'error',
          'Transaction Failed',
          `Transaction ${transaction.txHash.substring(0, 8)}... has failed.`,
          7000
        );

        queryClient.invalidateQueries({ queryKey: ['transactions'] });
      }

      // Update the previous status map
      previousStatuses.set(transaction.txHash, transaction.status);
    });

    previousStatusesRef.current = previousStatuses;
  }, [data, updateTransaction, addNotification, queryClient]);

  return {
    pendingTransactions: data?.transactions || [],
    isPolling: isLoading,
  };
}
