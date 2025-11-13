import { MainLayout } from '@/components/layout/main-layout';
import { TransactionDetails } from '@/components/payments/transaction-details';

interface PageProps {
  params: {
    id: string;
  };
}

export default function TransactionDetailsPage({ params }: PageProps) {
  return (
    <MainLayout>
      <TransactionDetails transactionId={params.id} />
    </MainLayout>
  );
}
