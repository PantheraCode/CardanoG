'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

interface Transaction {
  id: string;
  recipient: string;
  amount: string;
  asset: string;
  status: 'pending' | 'confirmed' | 'failed';
  date: Date;
  txHash?: string;
  note?: string;
  label?: string;
}

export function TransactionHistory() {
  const [transactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAsset, setFilterAsset] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Icons.Check className="w-4 h-4" />;
      case 'pending':
        return <Icons.Clock className="w-4 h-4" />;
      case 'failed':
        return <Icons.X className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 12)}...${address.slice(-8)}`;
  };

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Transaction History</h2>
            <p className="text-sm text-muted-foreground mt-1">View and manage your payment history</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Icons.Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by address or tx hash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </Select>
          <Select value={filterAsset} onChange={(e) => setFilterAsset(e.target.value)}>
            <option value="all">All Assets</option>
            <option value="ADA">ADA</option>
            <option value="USDC">USDC</option>
            <option value="DJED">DJED</option>
            <option value="iUSD">iUSD</option>
          </Select>
        </div>

        {/* Transaction List */}
        {transactions.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Icons.History className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No transactions yet</h3>
            <p className="text-muted-foreground">Your transaction history will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icons.Send className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-foreground">To: {formatAddress(tx.recipient)}</p>
                      {tx.label && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-600 border border-blue-200">
                          {tx.label}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {tx.date.toLocaleDateString()} at {tx.date.toLocaleTimeString()}
                    </p>
                    {tx.note && (
                      <p className="text-xs text-muted-foreground mt-1 italic">Note: {tx.note}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-foreground">
                      {tx.amount} {tx.asset}
                    </p>
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${getStatusColor(tx.status)}`}>
                      {getStatusIcon(tx.status)}
                      <span className="capitalize">{tx.status}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Icons.ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
