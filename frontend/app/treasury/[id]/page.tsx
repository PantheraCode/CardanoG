'use client';

import { useParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { TreasuryDashboard } from '@/components/treasury/treasury-dashboard';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';

export default function TreasuryDetailPage() {
  const params = useParams();
  const treasuryId = params.id as string;
  const token = useAuthStore((state) => state.token);

  const { data: treasury, isLoading, error } = useQuery({
    queryKey: ['treasury', treasuryId],
    queryFn: async () => {
      return apiClient.get(`/api/treasury/${treasuryId}`, token || undefined);
    },
    enabled: !!token && !!treasuryId,
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading treasury...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !treasury) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-destructive mb-4">Failed to load treasury</p>
            <p className="text-sm text-muted-foreground">
              {error instanceof Error ? error.message : 'Unknown error'}
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Treasury Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage your multi-signature treasury wallet
          </p>
        </div>
        <TreasuryDashboard treasuryId={treasuryId} treasury={treasury as any} />
      </div>
    </MainLayout>
  );
}
