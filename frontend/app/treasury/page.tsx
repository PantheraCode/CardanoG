'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Plus, Wallet } from 'lucide-react';

export default function TreasuryPage() {
  const router = useRouter();

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Treasury Management</h1>
            <p className="text-muted-foreground mt-2">
              Manage multi-signature treasury wallets for your organization
            </p>
          </div>
          <Button onClick={() => router.push('/treasury/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Treasury
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Get Started
            </CardTitle>
            <CardDescription>
              Create your first multi-signature treasury wallet
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Treasury wallets enable secure multi-signature management of funds with configurable
              approval thresholds and spending limits.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">Multi-Signature</h3>
                <p className="text-sm text-muted-foreground">
                  Require multiple approvals before executing transactions
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">Role-Based Access</h3>
                <p className="text-sm text-muted-foreground">
                  Assign Admin, Approver, and Proposer roles to signers
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">Spending Limits</h3>
                <p className="text-sm text-muted-foreground">
                  Set optional spending limits and time windows
                </p>
              </div>
            </div>
            <Button onClick={() => router.push('/treasury/create')} className="w-full">
              Create Your First Treasury
            </Button>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
