'use client';

import { useParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { ProposalCreationForm } from '@/components/treasury/proposal-creation-form';

export default function CreateProposalPage() {
  const params = useParams();
  const treasuryId = params.id as string;

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Create Proposal</h1>
          <p className="text-muted-foreground mt-2">
            Propose a new transaction for treasury approval
          </p>
        </div>
        <ProposalCreationForm treasuryId={treasuryId} />
      </div>
    </MainLayout>
  );
}
