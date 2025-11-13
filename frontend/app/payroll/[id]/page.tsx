'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { PayrollDetail } from '@/components/payroll/payroll-detail';
import { Card, CardContent } from '@/components/ui/card';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import type { PayrollEntryInput } from '@cardanopay/shared';

interface PayrollBatchDetail {
  id: string;
  payPeriod: string;
  totalAmount: string;
  asset: string;
  status: string;
  employeeCount: number;
  txHash?: string;
  employees: PayrollEntryInput[];
  createdAt: string;
  updatedAt: string;
}

export default function PayrollDetailPage() {
  const params = useParams();
  const token = useAuthStore((state) => state.token);
  const [batch, setBatch] = useState<PayrollBatchDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBatch = async () => {
      if (!token || !params.id) return;

      try {
        setIsLoading(true);
        const data = await apiClient.get<PayrollBatchDetail>(
          `/api/payroll/${params.id}`,
          token
        );
        setBatch(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load payroll batch');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBatch();
  }, [params.id, token]);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Payroll Batch Details</h1>
          <p className="text-muted-foreground mt-2">
            View and manage your payroll batch
          </p>
        </div>

        {isLoading && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">Loading payroll batch...</div>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-center py-8">
                <div className="text-red-500">{error}</div>
              </div>
            </CardContent>
          </Card>
        )}

        {batch && <PayrollDetail batch={batch} />}
      </div>
    </MainLayout>
  );
}
