'use client';

import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { PendingApprovalsList } from '@/components/treasury/pending-approvals-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function TreasuryProposalsPage() {
  const params = useParams();
  const router = useRouter();
  const treasuryId = params.id as string;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Treasury Proposals</h1>
            <p className="text-muted-foreground mt-2">
              Review and approve pending transaction proposals
            </p>
          </div>
          <Button onClick={() => router.push(('/treasury/' + treasuryId + '/propose') as any)}>
            <Plus className="h-4 w-4 mr-2" />
            New Proposal
          </Button>
        </div>
        <PendingApprovalsList treasuryId={treasuryId} />
      </div>
    </MainLayout>
  );
}
