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
      <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
        <BackgroundOrbs />
        
        <div className="max-w-6xl mx-auto py-16 px-8 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Icons.Treasury className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary tracking-tight">
                Treasury Management
              </h1>
              <p className="text-lg text-muted-foreground mt-1">
                Manage multi-signature treasury wallets for your organization
              </p>
            </div>
          </div>
          <Button 
            onClick={() => router.push('/treasury/create')}
            className="bg-primary hover:bg-primary text-foreground h-12 px-6 hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Treasury
          </Button>
        </div>

        {/* Get Started Card */}
        <Card className="bg-card border border-primary/20 p-8 hover:border-primary/40 hover:bg-primary/5 transition-all">
          <div className="space-y-8">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Icons.Wallet className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-foreground tracking-tight">
                  Get Started
                </h2>
                <p className="text-lg text-muted-foreground">
                  Create your first multi-signature treasury wallet
                </p>
              </div>
            </div>

            {/* Description */}
            <p className="text-muted-foreground text-lg leading-relaxed">
              Treasury wallets enable secure multi-signature management of funds with configurable
              approval thresholds and spending limits.
            </p>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 border border-primary/20 rounded-xl bg-primary/5 hover:border-primary/40 hover:bg-primary/10 transition-all">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3 tracking-tight">
                  Multi-Signature
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Require multiple approvals before executing transactions
                </p>
              </div>

              <div className="p-6 border border-primary/20 rounded-xl bg-primary/5 hover:border-primary/40 hover:bg-primary/10 transition-all">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                  <Icons.Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3 tracking-tight">
                  Role-Based Access
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Assign Admin, Approver, and Proposer roles to signers
                </p>
              </div>

              <div className="p-6 border border-primary/20 rounded-xl bg-primary/5 hover:border-primary/40 hover:bg-primary/10 transition-all">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3 tracking-tight">
                  Spending Limits
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Set optional spending limits and time windows
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <Button 
              onClick={() => router.push('/treasury/create')} 
              className="w-full bg-primary hover:bg-primary text-foreground h-14 text-lg font-semibold hover:scale-105 transition-all"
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
