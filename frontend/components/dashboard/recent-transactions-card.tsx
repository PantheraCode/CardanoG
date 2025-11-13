'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRecentTransactions } from '@/hooks/use-transactions';
import { useAuthStore } from '@/stores/auth-store';
import type { TransactionStatus, TransactionType } from '@/hooks/use-transactions';

function getStatusColor(status: TransactionStatus): string {
  switch (status) {
    case 'CONFIRMED':
      return 'text-green-600 dark:text-green-400';
    case 'PENDING':
    case 'SUBMITTED':
      return 'text-yellow-600 dark:text-yellow-400';
    case 'FAILED':
    case 'CANCELLED':
      return 'text-red-600 dark:text-red-400';
    default:
      return 'text-muted-foreground';
  }
}

function getStatusIcon(status: TransactionStatus): string {
  switch (status) {
    case 'CONFIRMED':
      return '✓';
    case 'PENDING':
    case 'SUBMITTED':
      return '⏳';
    case 'FAILED':
    case 'CANCELLED':
      return '✗';
    default:
      return '•';
  }
}

function getTypeLabel(type: TransactionType): string {
  switch (type) {
    case 'PAYMENT':
      return 'Payment';
    case 'ESCROW_LOCK':
      return 'Escrow Lock';
    case 'ESCROW_RELEASE':
      return 'Escrow Release';
    case 'PAYROLL':
      return 'Payroll';
    case 'TREASURY':
      return 'Treasury';
    default:
      return type;
  }
}

function truncateAddress(address: string): string {
  if (address.length <= 16) return address;
  return `${address.slice(0, 8)}...${address.slice(-8)}`;
}

export function RecentTransactionsCard() {
  const { isAuthenticated } = useAuthStore();
  const { data, isLoading, error } = useRecentTransactions(5);

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Sign in to view transactions</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">Failed to load transactions</p>
        </CardContent>
      </Card>
    );
  }

  const transactions = data?.transactions || [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">Recent Transactions</CardTitle>
        <Link href="/payments?tab=history">
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No transactions yet</p>
            <Link href="/payments">
              <Button variant="link" size="sm" className="mt-2">
                Send your first payment
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer"
                onClick={() => (window.location.href = `/payments/${tx.id}`)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-sm font-medium ${getStatusColor(tx.status)}`}>
                        {getStatusIcon(tx.status)}
                      </span>
                      <span className="text-sm font-medium">{getTypeLabel(tx.type)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      To: {truncateAddress(tx.to)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(tx.createdAt).toLocaleDateString()} at{' '}
                      {new Date(tx.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {parseFloat(tx.amount).toFixed(2)} {tx.asset}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{tx.status.toLowerCase()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
