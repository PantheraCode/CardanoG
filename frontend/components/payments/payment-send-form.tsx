'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useEstimateFee, useSendPayment, useBalance } from '@/hooks/use-payment';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';

const SUPPORTED_ASSETS = [
  { value: 'ADA', label: 'ADA (Cardano)', symbol: '₳' },
  { value: 'USDC', label: 'USDC (USD Coin)', symbol: '$' },
  { value: 'DJED', label: 'DJED (Stablecoin)', symbol: '$' },
  { value: 'iUSD', label: 'iUSD (Indigo USD)', symbol: '$' },
];

// Cardano address validation regex (simplified)
const CARDANO_ADDRESS_REGEX = /^addr(_test)?1[a-z0-9]{58,}$/;

export function PaymentSendForm() {
  const router = useRouter();
  const { isConnected } = useWalletStore();
  const { isAuthenticated } = useAuthStore();
  const { data: balanceData } = useBalance();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState('ADA');
  const [metadata, setMetadata] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addressValidated, setAddressValidated] = useState(false);

  // Fee estimation
  const estimateRequest =
    recipient && amount && CARDANO_ADDRESS_REGEX.test(recipient)
      ? { recipient, amount, asset }
      : null;

  const { data: feeEstimate, isLoading: isEstimating } = useEstimateFee(estimateRequest);

  // Payment mutation
  const sendPayment = useSendPayment();

  // Validate address on change
  useEffect(() => {
    if (recipient) {
      const isValid = CARDANO_ADDRESS_REGEX.test(recipient);
      setAddressValidated(isValid);
      if (!isValid && recipient.length > 10) {
        setErrors((prev) => ({ ...prev, recipient: 'Invalid Cardano address format' }));
      } else {
        setErrors((prev) => {
          const { recipient: _recipient, ...rest } = prev;
          return rest;
        });
      }
    } else {
      setAddressValidated(false);
    }
  }, [recipient]);

  // Validate amount
  useEffect(() => {
    if (amount) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        setErrors((prev) => ({ ...prev, amount: 'Amount must be greater than 0' }));
      } else {
        setErrors((prev) => {
          const { amount: _amount, ...rest } = prev;
          return rest;
        });
      }
    }
  }, [amount]);

  // Check balance
  const checkBalance = () => {
    if (!balanceData || !amount) return true;

    const numAmount = parseFloat(amount);
    const feeAda = feeEstimate ? parseFloat(feeEstimate.fee.ada) : 0;

    if (asset === 'ADA') {
      const availableAda = parseFloat(balanceData.ada);
      const required = numAmount + feeAda;
      if (availableAda < required) {
        setErrors((prev) => ({
          ...prev,
          amount: `Insufficient balance. Required: ${required.toFixed(6)} ADA, Available: ${availableAda.toFixed(6)} ADA`,
        }));
        return false;
      }
    } else {
      // Check if user has enough of the asset
      const assetBalance = balanceData.assets.find((a) => a.asset === asset);
      if (!assetBalance || parseFloat(assetBalance.quantity) < numAmount) {
        setErrors((prev) => ({
          ...prev,
          amount: `Insufficient ${asset} balance`,
        }));
        return false;
      }

      // Check if user has enough ADA for fees
      const availableAda = parseFloat(balanceData.ada);
      if (availableAda < feeAda) {
        setErrors((prev) => ({
          ...prev,
          amount: `Insufficient ADA for transaction fees. Required: ${feeAda.toFixed(6)} ADA`,
        }));
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const newErrors: Record<string, string> = {};

    if (!recipient) {
      newErrors.recipient = 'Recipient address is required';
    } else if (!CARDANO_ADDRESS_REGEX.test(recipient)) {
      newErrors.recipient = 'Invalid Cardano address format';
    }

    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else if (parseFloat(amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Check balance
    if (!checkBalance()) {
      return;
    }

    try {
      // Parse metadata if provided
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let parsedMetadata: Record<string, any> | undefined;
      if (metadata.trim()) {
        try {
          parsedMetadata = JSON.parse(metadata);
        } catch {
          setErrors((prev) => ({ ...prev, metadata: 'Invalid JSON format' }));
          return;
        }
      }

      // Send payment
      const result = await sendPayment.mutateAsync({
        recipient,
        amount,
        asset,
        metadata: parsedMetadata,
      });

      // Redirect to transaction details
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      router.push(`/payments/transactions/${result.transactionId}` as any);
    } catch (error) {
      console.error('Payment failed:', error);
      setErrors((prev) => ({
        ...prev,
        submit: error instanceof Error ? error.message : 'Failed to send payment',
      }));
    }
  };

  if (!isConnected || !isAuthenticated) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">
          Please connect your wallet and authenticate to send payments.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6" aria-label="Send payment form">
        {/* Recipient Address */}
        <div className="space-y-2">
          <Label htmlFor="recipient" required>
            Recipient Address
          </Label>
          <Input
            id="recipient"
            type="text"
            placeholder="addr_test1..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            error={errors.recipient}
            className={addressValidated ? 'border-green-500' : ''}
          />
          {addressValidated && (
            <p className="text-sm text-green-600" role="status" aria-live="polite">
              ✓ Valid Cardano address
            </p>
          )}
        </div>

        {/* Amount and Asset */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount" required>
              Amount
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.000001"
              min="0"
              placeholder="0.000000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={errors.amount}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="asset" required>
              Asset
            </Label>
            <Select
              id="asset"
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              error={errors.asset}
            >
              {SUPPORTED_ASSETS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Balance Display */}
        {balanceData && (
          <div className="p-4 bg-muted rounded-md" role="region" aria-label="Available balance">
            <p className="text-sm font-medium mb-2">Available Balance</p>
            <div className="space-y-1">
              <p className="text-sm">
                ADA: <span className="font-mono">{parseFloat(balanceData.ada).toFixed(6)}</span> ₳
              </p>
              {balanceData.assets.map((a) => (
                <p key={a.asset} className="text-sm">
                  {a.name || a.asset}:{' '}
                  <span className="font-mono">{parseFloat(a.quantity).toFixed(6)}</span>
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Fee Estimation */}
        {feeEstimate && (
          <div
            className="p-4 bg-blue-50 dark:bg-blue-950 rounded-md border border-blue-200 dark:border-blue-800"
            role="region"
            aria-label="Transaction fee estimate"
          >
            <p className="text-sm font-medium mb-2">Estimated Transaction Fee</p>
            <p className="text-lg font-mono">
              {parseFloat(feeEstimate.fee.ada).toFixed(6)} ADA
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              ({feeEstimate.fee.lovelace} lovelace)
            </p>
          </div>
        )}

        {isEstimating && (
          <p className="text-sm text-muted-foreground">Estimating fee...</p>
        )}

        {/* Metadata (Optional) */}
        <div className="space-y-2">
          <Label htmlFor="metadata">Metadata (Optional JSON)</Label>
          <textarea
            id="metadata"
            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder='{"note": "Payment for services"}'
            value={metadata}
            onChange={(e) => setMetadata(e.target.value)}
          />
          {errors.metadata && <p className="text-sm text-red-500">{errors.metadata}</p>}
        </div>

        {/* Submit Error */}
        {errors.submit && (
          <div
            className="p-4 bg-red-50 dark:bg-red-950 rounded-md border border-red-200 dark:border-red-800"
            role="alert"
            aria-live="assertive"
          >
            <p className="text-sm text-red-600 dark:text-red-400">{errors.submit}</p>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full"
          disabled={
            !recipient ||
            !amount ||
            !addressValidated ||
            Object.keys(errors).length > 0 ||
            sendPayment.isPending ||
            isEstimating
          }
        >
          {sendPayment.isPending ? 'Sending...' : 'Send Payment'}
        </Button>
      </form>
    </Card>
  );
}
