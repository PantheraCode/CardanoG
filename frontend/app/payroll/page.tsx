'use client';

import Link from 'next/link';
import { PayrollList } from '@/components/payroll/payroll-list';
import { Button } from '@/components/ui/button';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Calendar, Plus } from 'lucide-react';
import { Icons } from '@/components/ui/icons';

export default function PayrollPage() {
  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
        <BackgroundOrbs />
        
        <div className="max-w-7xl mx-auto py-16 px-8 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Icons.Users className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-primary tracking-tight">
                Payroll Management
              </h1>
              <p className="text-lg text-muted-foreground mt-1">
                Create and manage payroll batches for your employees
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/payroll/recurring">
              <Button 
                variant="outline" 
                className="border-primary/30 hover:border-primary text-foreground h-12 px-6"
              >
                <Calendar className="w-5 h-5 mr-2" />
                Recurring Payroll
              </Button>
            </Link>
            <Link href="/payroll/create">
              <Button className="bg-primary hover:bg-primary text-foreground h-12 px-6 hover:scale-105 transition-all">
                <Plus className="w-5 h-5 mr-2" />
                Create Payroll
              </Button>
            </Link>
          </div>
        </div>

          {/* Payroll List */}
          <PayrollList />
        </div>
      </div>
    </DashboardLayout>
  );
}
