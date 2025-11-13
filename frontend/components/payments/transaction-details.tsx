'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { apiClient } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Transaction } from '@/hooks/use-transactions';

interface TransactionDetailsProps {
  transactionId: string;
}

interface TransactionDetailsResponse extends Transaction {
  confirmations: number;
}

const EXPLORER_URL = process.env.NEXT_PUBLIC_NETWORK === 'mainnet'
  ? 'https://cardanoscan.io/transaction'
  : 'https://preview.cardanoscan.io/transaction';

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  SUBMITTED: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  FAILED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  CANCELLED: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
};

export function TransactionDetails({ transactionId }: TransactionDetailsProps) {
  const { token } = useAuthStore();

  const { data: transaction, isLoading, error } = useQuery<TransactionDetailsResponse>({
    queryKey: ['transaction', transactionId],
    queryFn: async () => {
      if (!token) {
        throw new Error('Not authenticated');
      }
      return apiClient.get<TransactionDetailsResponse>(
        `/api/payments/${transactionId}`,
        token
      );
    },
    enabled: !!token && !!transactionId,
    refetchInterval: (query) => {
      // Poll every 10 seconds if transaction is pending or submitted
      const data = query.state.data;
      return data?.status === 'PENDING' || data?.status === 'SUBMITTED' ? 10000 : false;
    },
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading transaction details...</p>
      </Card>
    );
  }

  if (error || !transaction) {
    return (
      <Card className="p-6">
        <p className="text-center text-red-500">
          {error instanceof Error ? error.message : 'Failed to load transaction'}
        </p>
      </Card>
    );
  }

  const statusColor = STATUS_COLORS[transaction.status] || STATUS_COLORS.PENDING;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Transaction Details</h1>
        <p className="text-muted-foreground">View complete transaction information</p>
      </div>

      {/* Status Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Status</p>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}>
              {transaction.status}
            </span>
          </div>
          {transaction.txHash && (
            <Button
              variant="outline"
              onClick={() => window.open(`${EXPLORER_URL}/${transaction.txHash}`, '_blank')}
            >
              View on Explorer
            </Button>
          )}
        </div>

        {/* Confirmation Progress */}
        {transaction.status === 'CONFIRMED' && transaction.confirmations > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium">Confirmations</p>
              <p className="text-sm font-mono">{transaction.confirmations}</p>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((transaction.confirmations / 15) * 100, 100)}%`,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {transaction.confirmations >= 15 ? 'Fully confirmed' : 'Confirming...'}
            </p>
          </div>
        )}

        {/* Transaction Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Amount */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">Amount</p>
            <p className="text-lg font-mono">
              {parseFloat(transaction.amount).toFixed(6)} {transaction.asset}
            </p>
          </div>

          {/* Type */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">Type</p>
            <p className="text-lg">{transaction.type.replace(/_/g, ' ')}</p>
          </div>

          {/* From */}
          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground mb-1">From</p>
            <p className="text-sm font-mono break-all">{transaction.from}</p>
          </div>

          {/* To */}
          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground mb-1">To</p>
            <p className="text-sm font-mono break-all">{transaction.to}</p>
          </div>

          {/* Transaction Hash */}
          {transaction.txHash && (
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground mb-1">Transaction Hash</p>
              <p className="text-sm font-mono break-all">{transaction.txHash}</p>
            </div>
          )}

          {/* Block Info */}
          {transaction.blockHeight && (
            <>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Block Height</p>
                <p className="text-sm font-mono">{transaction.blockHeight}</p>
              </div>
              {transaction.blockTime && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Block Time</p>
                  <p className="text-sm">
                    {new Date(transaction.blockTime).toLocaleString()}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Created At */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">Created</p>
            <p className="text-sm">{new Date(transaction.createdAt).toLocaleString()}</p>
          </div>

          {/* Updated At */}
          <div>
            <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
            <p className="text-sm">{new Date(transaction.updatedAt).toLocaleString()}</p>
          </div>
        </div>

        {/* Metadata */}
        {transaction.metadata && Object.keys(transaction.metadata).length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm font-medium mb-2">Metadata</p>
            <pre className="bg-muted p-4 rounded-md text-xs overflow-x-auto">
              {JSON.stringify(transaction.metadata, null, 2)}
            </pre>
          </div>
        )}
      </Card>
    </div>
  );
}
