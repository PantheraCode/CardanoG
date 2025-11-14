'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { Icons } from '@/components/ui/icons';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useRouter } from 'next/navigation';
import { Plus, Shield, DollarSign } from 'lucide-react';

export default function TreasuryPage() {
  const router = useRouter();

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        <BackgroundOrbs />
        
        <div className="container max-w-6xl py-16 px-8 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="space-y-4">
            <h1 className="font-display text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent tracking-tight">
              Treasury Management
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed">
              Manage multi-signature treasury wallets for your organization
            </p>
          </div>
          <Button 
            onClick={() => router.push('/treasury/create')}
            className="bg-purple-600 hover:bg-purple-700 text-white h-12 px-6 hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Treasury
          </Button>
        </div>

        {/* Get Started Card */}
        <Card className="bg-transparent border border-purple-500/20 p-8 hover:border-purple-500/40 hover:bg-purple-500/5 transition-all">
          <div className="space-y-8">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-purple-600/20 flex items-center justify-center flex-shrink-0">
                <Icons.Wallet className="w-8 h-8 text-purple-400" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-white tracking-tight">
                  Get Started
                </h2>
                <p className="text-lg text-gray-400">
                  Create your first multi-signature treasury wallet
                </p>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-400 text-lg leading-relaxed">
              Treasury wallets enable secure multi-signature management of funds with configurable
              approval thresholds and spending limits.
            </p>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 border border-purple-500/20 rounded-xl bg-purple-600/5 hover:border-purple-500/40 hover:bg-purple-600/10 transition-all">
                <div className="w-12 h-12 rounded-lg bg-purple-600/20 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white mb-3 tracking-tight">
                  Multi-Signature
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  Require multiple approvals before executing transactions
                </p>
              </div>

              <div className="p-6 border border-purple-500/20 rounded-xl bg-purple-600/5 hover:border-purple-500/40 hover:bg-purple-600/10 transition-all">
                <div className="w-12 h-12 rounded-lg bg-purple-600/20 flex items-center justify-center mb-4">
                  <Icons.Users className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white mb-3 tracking-tight">
                  Role-Based Access
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  Assign Admin, Approver, and Proposer roles to signers
                </p>
              </div>

              <div className="p-6 border border-purple-500/20 rounded-xl bg-purple-600/5 hover:border-purple-500/40 hover:bg-purple-600/10 transition-all">
                <div className="w-12 h-12 rounded-lg bg-purple-600/20 flex items-center justify-center mb-4">
                  <DollarSign className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white mb-3 tracking-tight">
                  Spending Limits
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  Set optional spending limits and time windows
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <Button 
              onClick={() => router.push('/treasury/create')} 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white h-14 text-lg font-semibold hover:scale-105 transition-all"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Treasury
            </Button>
          </div>
        </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
