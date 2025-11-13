'use client';

import Link from 'next/link';
import { useWalletStore } from '@/stores/wallet-store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HexPattern, CircuitTraces, StarsBackground } from '@/components/ui/background-effects';
import { Icons } from '@/components/ui/icons';

export default function DashboardPage() {
  const { isConnected, balance } = useWalletStore();
  const balanceAda = balance?.ada || '0.000000';

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-black text-white relative">
        <StarsBackground />
        <HexPattern />
        <div className="container py-16 relative z-10">
          <div className="max-w-2xl mx-auto text-center py-20">
            <div className="w-20 h-20 rounded-full glass mx-auto mb-6 flex items-center justify-center">
              <Icons.Wallet className="w-10 h-10 text-purple-400" />
            </div>
            <h1 className="font-display text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent tracking-tight">
              Connect Your Wallet
            </h1>
            <p className="text-xl text-gray-400 mb-8">
              Please connect your Cardano wallet using the button in the header to access the dashboard
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <StarsBackground />
      <HexPattern />
      <CircuitTraces />
      
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-purple-950/10 to-black pointer-events-none" />
      
      <div className="container py-16 relative z-10 space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <h1 className="font-display text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent tracking-tighter">
            Dashboard
          </h1>
          <p className="text-xl text-gray-400 leading-relaxed max-w-2xl">
            Welcome back! Here's your account overview and quick actions.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="text-sm font-medium text-purple-300">Wallet Balance</div>
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icons.Wallet className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="text-4xl font-bold text-white mb-2">{balanceAda}</div>
            <div className="text-sm text-gray-400">ADA</div>
            <div className="text-xs text-gray-500 mt-2">
              ≈ ${(parseFloat(balanceAda) * 0.35).toFixed(2)} USD
            </div>
          </Card>

          <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="text-sm font-medium text-purple-300">Total Sent</div>
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icons.Send className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="text-4xl font-bold text-white mb-2">0</div>
            <div className="text-sm text-gray-400">Transactions</div>
          </Card>

          <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="text-sm font-medium text-purple-300">Pending</div>
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icons.Clock className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="text-4xl font-bold text-white mb-2">0</div>
            <div className="text-sm text-gray-400">Transactions</div>
          </Card>

          <Card className="glass p-8 hover:glass-strong hover:glow transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="text-sm font-medium text-purple-300">This Month</div>
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icons.Chart className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="text-4xl font-bold text-white mb-2">0</div>
            <div className="text-sm text-gray-400">ADA Volume</div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight">Quick Actions</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/payments" className="block group">
              <Card className="glass p-8 hover:glass-strong hover:glow transition-all cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Icons.Send className="w-7 h-7 text-purple-400" />
                </div>
                <div className="font-display text-xl font-semibold text-white mb-2 tracking-tight">Send Payment</div>
                <div className="text-sm text-gray-400">
                  Send ADA or stablecoins instantly
                </div>
              </Card>
            </Link>

            <Link href="/payroll/create" className="block group">
              <Card className="glass p-8 hover:glass-strong hover:glow transition-all cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Icons.Users className="w-7 h-7 text-purple-400" />
                </div>
                <div className="font-display text-xl font-semibold text-white mb-2 tracking-tight">Create Payroll</div>
                <div className="text-sm text-gray-400">
                  Batch payment distribution
                </div>
              </Card>
            </Link>

            <Link href="/treasury/create" className="block group">
              <Card className="glass p-8 hover:glass-strong hover:glow transition-all cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Icons.Treasury className="w-7 h-7 text-purple-400" />
                </div>
                <div className="font-display text-xl font-semibold text-white mb-2 tracking-tight">New Treasury</div>
                <div className="text-sm text-gray-400">
                  Multi-sig wallet setup
                </div>
              </Card>
            </Link>

            <Link href="/payments/history" className="block group">
              <Card className="glass p-8 hover:glass-strong hover:glow transition-all cursor-pointer h-full">
                <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Icons.History className="w-7 h-7 text-purple-400" />
                </div>
                <div className="font-display text-xl font-semibold text-white mb-2 tracking-tight">View History</div>
                <div className="text-sm text-gray-400">
                  Transaction history
                </div>
              </Card>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-6">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight">Recent Activity</h2>
          <Card className="glass p-12 hover:glass-strong transition-all">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full glass-strong mx-auto flex items-center justify-center">
                <Icons.History className="w-10 h-10 text-purple-400" />
              </div>
              <div className="space-y-2">
                <p className="text-xl text-gray-300 font-medium">No recent transactions</p>
                <p className="text-sm text-gray-500">Your transaction history will appear here</p>
              </div>
              <Link href="/payments">
                <Button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-6 text-lg glow hover:scale-105 transition-all">
                  Send Your First Payment
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
