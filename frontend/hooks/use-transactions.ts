'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { apiClient } from '@/lib/api-client';

export type TransactionStatus = 'PENDING' | 'SUBMITTED' | 'CONFIRMED' | 'FAILED' | 'CANCELLED';
export type TransactionType =
  | 'PAYMENT'
  | 'ESCROW_LOCK'
  | 'ESCROW_RELEASE'
  | 'PAYROLL'
  | 'TREASURY';

export interface Transaction {
  id: string;
  txHash: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: string;
  asset: string;
  from: string;
  to: string;
  metadata?: any;
  blockHeight?: number;
  blockTime?: string;
  createdAt: string;
  updatedAt: string;
}

interface TransactionHistoryResponse {
  transactions: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface UseTransactionsOptions {
  page?: number;
  limit?: number;
  status?: TransactionStatus;
  type?: TransactionType;
  enabled?: boolean;
}

export function useTransactions(options: UseTransactionsOptions = {}) {
  const { page = 1, limit = 50, status, type, enabled = true } = options;
  const { token, isAuthenticated } = useAuthStore();

  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });

  if (status) queryParams.append('status', status);
  if (type) queryParams.append('type', type);

  return useQuery<TransactionHistoryResponse>({
    queryKey: ['transactions', page, limit, status, type],
    queryFn: async () => {
      if (!token) {
        throw new Error('Not authenticated');
      }
      return apiClient.get<TransactionHistoryResponse>(
        `/api/payments/history?${queryParams.toString()}`,
        token
      );
    },
    enabled: enabled && isAuthenticated && !!token,
    staleTime: 10000, // Consider data stale after 10 seconds
  });
}

export function useRecentTransactions(limit: number = 5) {
  return useTransactions({ limit, page: 1 });
}
