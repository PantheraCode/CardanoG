'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSubmitPayrollBatch } from '@/hooks/use-payroll';
import { useWalletStore } from '@/stores/wallet-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { PayrollEntryInput } from '@cardanopay/shared';

interface PayrollDetailProps {
  batch: {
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
  };
}

const STATUS_COLORS = {
  DRAFT: 'bg-gray-100 text-gray-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  SUBMITTED: 'bg-primary/10 text-primary',
  CONFIRMED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        STATUS_COLORS[status as keyof typeof STATUS_COLORS] || STATUS_COLORS.DRAFT
      }`}
    >
      {status}
    </span>
  );
}

function formatAmount(amount: string, asset: string) {
  const num = parseFloat(amount);
  if (asset === 'lovelace' || asset === 'ADA') {
    return `₳${(num / 1_000_000).toFixed(2)}`;
  }
  return `${num.toFixed(2)} ${asset}`;
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function PayrollDetail({ batch }: PayrollDetailProps) {
  const router = useRouter();
  const wallet = useWalletStore((state) => state.wallet);
  const submitBatch = useSubmitPayrollBatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStep, setSubmissionStep] = useState<
    'idle' | 'building' | 'signing' | 'submitting' | 'success' | 'error'
  >('idle');
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const canSubmit = ['DRAFT', 'PENDING', 'APPROVED'].includes(batch.status);

  const handleSubmit = async () => {
    if (!wallet) {
      setError('Please connect your wallet first');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSubmissionStep('building');

    try {
      // Step 1: Build transaction
      const result = await submitBatch.mutateAsync(batch.id);
      const unsignedTx = result.unsignedTx;

      // Step 2: Request wallet signature
      setSubmissionStep('signing');
      const signedTx = await wallet.api.signTx(unsignedTx, false);

      // Step 3: Submit to blockchain
      setSubmissionStep('submitting');
      const submittedTxHash = await wallet.api.submitTx(signedTx);

      // Step 4: Success
      setTxHash(submittedTxHash);
      setSubmissionStep('success');

      // Refresh after a delay
      setTimeout(() => {
        router.refresh();
      }, 2000);
    } catch (err: any) {
      console.error('Payroll submission error:', err);
      setError(err.message || 'Failed to submit payroll batch');
      setSubmissionStep('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Batch Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Batch Information</CardTitle>
            <StatusBadge status={batch.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Pay Period</p>
              <p className="font-medium">{batch.payPeriod}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="font-medium text-lg">{formatAmount(batch.totalAmount, batch.asset)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Employees</p>
              <p className="font-medium">{batch.employeeCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Asset</p>
              <p className="font-medium">{batch.asset === 'lovelace' ? 'ADA' : batch.asset}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">{formatDate(batch.createdAt)}</p>
            </div>
            {batch.txHash && (
              <div>
                <p className="text-sm text-muted-foreground">Transaction Hash</p>
                <p className="font-mono text-xs truncate">{batch.txHash}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Employee List */}
      <Card>
        <CardHeader>
          <CardTitle>Employees ({batch.employees.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Wallet Address</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batch.employees.map((employee, index) => (
                <TableRow key={index}>
                  <TableCell>{employee.name || '-'}</TableCell>
                  <TableCell className="font-mono text-xs">{employee.address}</TableCell>
                  <TableCell className="text-right">
                    {formatAmount(employee.amount, batch.asset)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Submission Progress */}
      {submissionStep !== 'idle' && (
        <Card>
          <CardHeader>
            <CardTitle>Submission Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    submissionStep === 'building'
                      ? 'bg-blue-500 text-foreground'
                      : submissionStep === 'signing' ||
                        submissionStep === 'submitting' ||
                        submissionStep === 'success'
                      ? 'bg-green-500 text-foreground'
                      : 'bg-gray-200'
                  }`}
                >
                  {submissionStep === 'building' ? '...' : '✓'}
                </div>
                <span>Building transaction</span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    submissionStep === 'signing'
                      ? 'bg-blue-500 text-foreground'
                      : submissionStep === 'submitting' || submissionStep === 'success'
                      ? 'bg-green-500 text-foreground'
                      : 'bg-gray-200'
                  }`}
                >
                  {submissionStep === 'signing' ? '...' : submissionStep === 'submitting' || submissionStep === 'success' ? '✓' : ''}
                </div>
                <span>Signing with wallet</span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    submissionStep === 'submitting'
                      ? 'bg-blue-500 text-foreground'
                      : submissionStep === 'success'
                      ? 'bg-green-500 text-foreground'
                      : 'bg-gray-200'
                  }`}
                >
                  {submissionStep === 'submitting' ? '...' : submissionStep === 'success' ? '✓' : ''}
                </div>
                <span>Submitting to blockchain</span>
              </div>
            </div>

            {submissionStep === 'success' && txHash && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm font-medium text-green-800 mb-2">
                  Payroll batch submitted successfully!
                </p>
                <p className="text-xs text-green-700 font-mono break-all">
                  Transaction Hash: {txHash}
                </p>
              </div>
            )}

            {submissionStep === 'error' && error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-4 justify-end">
        <Button variant="outline" onClick={() => router.back()}>
          Back to List
        </Button>
        {canSubmit && (
          <Button onClick={handleSubmit} disabled={isSubmitting || !wallet}>
            {isSubmitting ? 'Submitting...' : 'Submit Payroll'}
          </Button>
        )}
      </div>
    </div>
  );
}
