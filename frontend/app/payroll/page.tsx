'use client';

import Link from 'next/link';
import { MainLayout } from '@/components/layout/main-layout';
import { PayrollList } from '@/components/payroll/payroll-list';
import { Button } from '@/components/ui/button';

export default function PayrollPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Payroll Management</h1>
            <p className="text-muted-foreground mt-2">
              Create and manage payroll batches for your employees
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/payroll/recurring">
              <Button variant="outline">Recurring Payroll</Button>
            </Link>
            <Link href="/payroll/create">
              <Button>Create Payroll</Button>
            </Link>
          </div>
        </div>

        <PayrollList />
      </div>
    </MainLayout>
  );
}
