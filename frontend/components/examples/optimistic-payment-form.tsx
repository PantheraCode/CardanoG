'use client';

import { useState } from 'react';
import { useSendPayment } from '@/hooks/use-payment';
import { OptimisticButton } from '@/components/ui/optimistic-button';
import { LoadingOverlay } from '@/components/ui/loading-state';
import { useNotificationStore } from '@/stores/notification-store';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function OptimisticPaymentForm() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState('ADA');

  const sendPayment = useSendPayment();
  const { addNotification } = useNotificationStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await sendPayment.mutateAsync({
        recipient,
        amount,
        asset,
      });

      addNotification(
        'success',
        'Payment Sent',
        `Successfully sent ${amount} ${asset} to ${recipient.slice(0, 10)}...`
      );

      // Reset form
      setRecipient('');
      setAmount('');
    } catch (error) {
      addNotification(
        'error',
        'Payment Failed',
        error instanceof Error ? error.message : 'Failed to send payment'
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send Payment</CardTitle>
        <CardDescription>
          Send ADA or stablecoins with instant UI feedback
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoadingOverlay
          isLoading={sendPayment.isPending}
          message="Processing payment..."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recipient">Recipient Address</Label>
              <Input
                id="recipient"
                placeholder="addr1..."
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
                disabled={sendPayment.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.000001"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                disabled={sendPayment.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="asset">Asset</Label>
              <Select
                id="asset"
                value={asset}
                onChange={(e) => setAsset(e.target.value)}
                disabled={sendPayment.isPending}
              >
                <option value="ADA">ADA</option>
                <option value="USDC">USDC</option>
                <option value="DJED">DJED</option>
                <option value="iUSD">iUSD</option>
              </Select>
            </div>

            <OptimisticButton
              type="submit"
              className="w-full"
              isLoading={sendPayment.isPending}
              isSuccess={sendPayment.isSuccess}
              isError={sendPayment.isError}
              loadingText="Sending..."
              successText="Sent!"
              errorText="Failed"
              showStatusIcon
            >
              Send Payment
            </OptimisticButton>

            {sendPayment.isPending && (
              <p className="text-sm text-muted-foreground text-center">
                Your transaction is being processed. The UI has been updated optimistically.
              </p>
            )}
          </form>
        </LoadingOverlay>
      </CardContent>
    </Card>
  );
}
