'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { PayrollCreationForm } from '@/components/payroll/payroll-creation-form';

export default function CreatePayrollPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Create Payroll Batch</h1>
          <p className="text-muted-foreground mt-2">
            Add employees and amounts to create a new payroll batch
          </p>
        </div>

        <PayrollCreationForm />
      </div>
    </MainLayout>
  );
}
