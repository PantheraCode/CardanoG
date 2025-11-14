'use client';

import Link from 'next/link';
import { PayrollList } from '@/components/payroll/payroll-list';
import { Button } from '@/components/ui/button';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Calendar, Plus } from 'lucide-react';

export default function PayrollPage() {
  return (
    <DashboardLayout>
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        <BackgroundOrbs />
        
        <div className="container max-w-7xl py-16 px-8 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="space-y-4">
            <h1 className="font-display text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent tracking-tight">
              Payroll Management
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed">
              Create and manage payroll batches for your employees
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/payroll/recurring">
              <Button 
                variant="outline" 
                className="glass border-purple-500/30 hover:border-purple-500 text-white h-12 px-6"
              >
                <Calendar className="w-5 h-5 mr-2" />
                Recurring Payroll
              </Button>
            </Link>
            <Link href="/payroll/create">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white h-12 px-6 hover:scale-105 transition-all">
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
