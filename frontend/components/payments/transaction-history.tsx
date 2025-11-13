'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTransactions, TransactionStatus, TransactionType } from '@/hooks/use-transactions';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  SUBMITTED: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  FAILED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  CANCELLED: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
};

export function TransactionHistory() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, error } = useTransactions({
    page,
    limit: 50,
    status: statusFilter || undefined,
    type: typeFilter || undefined,
  });

  const handleExportCSV = () => {
    if (!data?.transactions) return;

    const headers = ['Date', 'Type', 'Status', 'Amount', 'Asset', 'From', 'To', 'Tx Hash'];
    const rows = data.transactions.map((tx) => [
      new Date(tx.createdAt).toISOString(),
      tx.type,
      tx.status,
      tx.amount,
      tx.asset,
      tx.from,
      tx.to,
      tx.txHash || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filter transactions by search query (address or hash)
  const filteredTransactions = data?.transactions.filter((tx) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      tx.from.toLowerCase().includes(query) ||
      tx.to.toLowerCase().includes(query) ||
      (tx.txHash && tx.txHash.toLowerCase().includes(query))
    );
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading transactions...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <p className="text-center text-red-500">
          {error instanceof Error ? error.message : 'Failed to load transactions'}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="search">Search by Address or Hash</Label>
            <Input
              id="search"
              type="text"
              placeholder="addr_test1... or tx hash"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TransactionStatus | '')}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
            </Select>
          </div>

          {/* Type Filter */}
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              id="type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as TransactionType | '')}
            >
              <option value="">All Types</option>
              <option value="PAYMENT">Payment</option>
              <option value="ESCROW_LOCK">Escrow Lock</option>
              <option value="ESCROW_RELEASE">Escrow Release</option>
              <option value="PAYROLL">Payroll</option>
              <option value="TREASURY">Treasury</option>
            </Select>
          </div>
        </div>

        {/* Export Button */}
        <div className="mt-4 flex justify-end">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            disabled={!filteredTransactions || filteredTransactions.length === 0}
          >
            Export CSV
          </Button>
        </div>
      </Card>

      {/* Transactions Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  From/To
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTransactions && filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx) => {
                  const statusColor = STATUS_COLORS[tx.status] || STATUS_COLORS.PENDING;
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() =>
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        router.push(`/payments/transactions/${tx.id}` as any)
                      }
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {tx.type.replace(/_/g, ' ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                        {parseFloat(tx.amount).toFixed(6)} {tx.asset}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">From:</p>
                          <p className="font-mono text-xs truncate max-w-[200px]">{tx.from}</p>
                          <p className="text-xs text-muted-foreground">To:</p>
                          <p className="font-mono text-xs truncate max-w-[200px]">{tx.to}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            router.push(`/payments/transactions/${tx.id}` as any);
                          }}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Page {data.pagination.page} of {data.pagination.totalPages} (
              {data.pagination.total} total)
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={!data.pagination.hasPreviousPage}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.pagination.hasNextPage}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
