import { MainLayout } from '@/components/layout/main-layout';
import { TransactionHistory } from '@/components/payments/transaction-history';

export default function TransactionHistoryPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Transaction History</h1>
          <p className="text-muted-foreground">
            View and manage all your payment transactions
          </p>
        </div>

        <TransactionHistory />
      </div>
    </MainLayout>
  );
}
