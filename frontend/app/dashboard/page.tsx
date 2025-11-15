'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useWalletStore } from '@/stores/wallet-store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { Icons } from '@/components/ui/icons';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { QuickActions } from '@/components/dashboard/quick-actions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function DashboardPage() {
  const { balance, wallet, address } = useWalletStore();
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const balanceAda = balance?.ada || '0.000000';

  // Format address for display
  const shortAddress = address 
    ? `${address.slice(0, 12)}...${address.slice(-8)}`
    : '';

  // Copy address to clipboard
  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        <BackgroundOrbs />
        
        <div className="max-w-7xl mx-auto py-12 px-8 relative z-10 space-y-10">
          {/* Welcome Header */}
          <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <p className="text-gray-400 text-lg">Hi {wallet?.name || 'Cardano'} User</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">
              Welcome Back
            </h1>
          </div>

          {/* Main Balance Card & Stats */}
          <div className="grid gap-6 lg:grid-cols-3 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            {/* Featured Balance Card */}
            <div className="lg:col-span-1">
            <Card className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-500 to-purple-700 border-0 p-8 h-full hover:scale-[1.02] transition-all duration-300 group">
              {/* Decorative pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full blur-2xl animate-pulse delay-75" />
              </div>
              
              <div className="relative z-10 space-y-6">
                <div className="space-y-1">
                  <p className="text-purple-100 text-sm font-medium">Current Balance</p>
                  <h2 className="font-display text-5xl font-bold text-white tracking-tight group-hover:scale-105 transition-transform duration-300">
                    ₳{parseFloat(balanceAda).toFixed(2)}
                  </h2>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-purple-100">Wallet</p>
                    <p className="text-white font-mono text-xs">{shortAddress}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/20">
                  <div className="flex items-center justify-between gap-4">
                    <Dialog open={showAddMoney} onOpenChange={setShowAddMoney}>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm"
                          className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm hover:scale-105 transition-all"
                        >
                          <Icons.Plus className="w-4 h-4 mr-2" />
                          Add Money
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-gray-900 border-gray-800 text-white">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-display">Add Money to Wallet</DialogTitle>
                          <DialogDescription className="text-gray-400">
                            Send ADA to your wallet address to add funds
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 py-4">
                          <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-300">Your Wallet Address</label>
                            <div className="relative">
                              <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 pr-12 font-mono text-sm break-all">
                                {address}
                              </div>
                              <Button
                                size="sm"
                                onClick={copyAddress}
                                className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-600 hover:bg-purple-700"
                              >
                                {copiedAddress ? (
                                  <>
                                    <Icons.Check className="w-4 h-4 mr-1" />
                                    Copied
                                  </>
                                ) : (
                                  'Copy'
                                )}
                              </Button>
                            </div>
                          </div>
                          
                          <div className="bg-purple-600/10 border border-purple-600/20 rounded-lg p-4 space-y-2">
                            <div className="flex items-start gap-3">
                              <Icons.Bell className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                              <div className="space-y-1">
                                <p className="text-sm font-medium text-purple-300">How to add funds</p>
                                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                                  <li>Copy your wallet address above</li>
                                  <li>Send ADA from an exchange or another wallet</li>
                                  <li>Your balance will update automatically</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      size="sm"
                      className="flex-1 bg-white text-purple-600 hover:bg-white/90 border-0 hover:scale-105 transition-all"
                      asChild
                    >
                      <Link href="/payments">
                        <Icons.Send className="w-4 h-4 mr-2" />
                        Send
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Stats Overview */}
          <div className="lg:col-span-2 grid gap-6 sm:grid-cols-2">
            <Card className="bg-gray-900/50 border border-gray-800 p-6 hover:border-purple-500/30 hover:bg-gray-900/70 hover:scale-[1.02] transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-purple-600/30 transition-all duration-300">
                  <Icons.Send className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Total Sent</p>
                <h3 className="font-display text-3xl font-bold text-white group-hover:text-purple-400 transition-colors">₳0.00</h3>
                <p className="text-xs text-gray-500">0 transactions</p>
              </div>
            </Card>

            <Card className="bg-gray-900/50 border border-gray-800 p-6 hover:border-orange-500/30 hover:bg-gray-900/70 hover:scale-[1.02] transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-orange-600/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-orange-600/30 transition-all duration-300">
                  <Icons.Clock className="w-6 h-6 text-orange-400" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Pending</p>
                <h3 className="font-display text-3xl font-bold text-white group-hover:text-orange-400 transition-colors">0</h3>
                <p className="text-xs text-gray-500">No pending transactions</p>
              </div>
            </Card>

            <Card className="bg-gray-900/50 border border-gray-800 p-6 hover:border-blue-500/30 hover:bg-gray-900/70 hover:scale-[1.02] transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600/30 transition-all duration-300">
                  <Icons.Chart className="w-6 h-6 text-blue-400" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">This Month</p>
                <h3 className="font-display text-3xl font-bold text-white group-hover:text-blue-400 transition-colors">₳0.00</h3>
                <p className="text-xs text-green-400">+0% from last month</p>
              </div>
            </Card>

            <Card className="bg-gray-900/50 border border-gray-800 p-6 hover:border-green-500/30 hover:bg-gray-900/70 hover:scale-[1.02] transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-green-600/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-green-600/30 transition-all duration-300">
                  <Icons.Wallet className="w-6 h-6 text-green-400" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Your Money</p>
                <h3 className="font-display text-3xl font-bold text-white group-hover:text-green-400 transition-colors">
                  ${(parseFloat(balanceAda) * 0.35).toFixed(2)}
                </h3>
                <p className="text-xs text-gray-500">USD equivalent</p>
              </div>
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <QuickActions />

          {/* Quick Actions */}
          <QuickActions />

          {/* Recent Activity */}
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white tracking-tight">Recent Activity</h2>
              <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300 hover:scale-105 transition-all">
                View All
              </Button>
            </div>
            
            <Card className="bg-gray-900/50 border border-gray-800 p-12 hover:border-gray-700 hover:bg-gray-900/70 transition-all duration-300">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-gray-800 mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Icons.History className="w-8 h-8 text-gray-600" />
                </div>
                <div className="space-y-1">
                  <p className="text-gray-300 font-medium">No recent transactions</p>
                  <p className="text-sm text-gray-500">Your transaction history will appear here</p>
                </div>
                <Link href="/payments">
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white mt-4 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30 transition-all">
                    <Icons.Send className="w-4 h-4 mr-2" />
                    Send Your First Payment
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
