'use client';

import Link from 'next/link';
import { MainLayout } from '@/components/layout/main-layout';
import { RecurringPayrollList } from '@/components/payroll/recurring-payroll-list';
import { Button } from '@/components/ui/button';

export default function RecurringPayrollPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Recurring Payroll</h1>
            <p className="text-muted-foreground mt-2">
              Manage automated payroll schedules
            </p>
          </div>
          <Link href="/payroll/recurring/new">
            <Button>Create Schedule</Button>
          </Link>
        </div>

        <RecurringPayrollList />
      </div>
    </MainLayout>
  );
}
