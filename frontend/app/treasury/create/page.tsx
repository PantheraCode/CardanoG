import { MainLayout } from '@/components/layout/main-layout';
import { TreasuryCreationForm } from '@/components/treasury/treasury-creation-form';

export default function CreateTreasuryPage() {
  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Create Treasury</h1>
          <p className="text-muted-foreground mt-2">
            Set up a multi-signature treasury wallet for your organization
          </p>
        </div>
        <TreasuryCreationForm />
      </div>
    </MainLayout>
  );
}
