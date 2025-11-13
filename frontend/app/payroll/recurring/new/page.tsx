'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { RecurringPayrollForm } from '@/components/payroll/recurring-payroll-form';

export default function NewRecurringPayrollPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Create Recurring Payroll</h1>
          <p className="text-muted-foreground mt-2">
            Set up automatic payroll payments on a recurring schedule
          </p>
        </div>

        <RecurringPayrollForm />
      </div>
    </MainLayout>
  );
}
