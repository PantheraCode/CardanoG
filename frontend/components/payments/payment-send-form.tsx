'use client';

import { useState } from 'react';
import { useWalletStore } from '@/stores/wallet-store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icons } from '@/components/ui/icons';

export function PaymentSendForm() {
  const { balance } = useWalletStore();
  const balanceAda = balance?.ada || '0.000000';
  
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState('ADA');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (!recipient || !amount) {
        throw new Error('Please fill in all fields');
      }

      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error('Invalid amount');
      }

      const balanceNum = parseFloat(balanceAda);
      if (amountNum > balanceNum) {
        throw new Error('Insufficient balance');
      }

      // Simulate payment
      await new Promise(resolve => setTimeout(resolve, 2000));

      setSuccess(true);
      setTimeout(() => {
        setRecipient('');
        setAmount('');
        setSuccess(false);
      }, 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickAmounts = [10, 50, 100, 500];

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Recipient Address */}
        <div className="space-y-2">
          <Label htmlFor="recipient" className="text-foreground font-medium">
            Recipient Address
          </Label>
          <Input
            id="recipient"
            placeholder="addr1..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={isSubmitting}
            className="border-border focus:border-primary"
          />
          <p className="text-xs text-muted-foreground">
            Enter a valid Cardano address
          </p>
        </div>

        {/* Amount */}
        <div className="space-y-2">
          <Label htmlFor="amount" className="text-foreground font-medium">
            Amount
          </Label>
          <div className="flex gap-2">
            <Input
              id="amount"
              type="number"
              step="0.000001"
              placeholder="0.000000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isSubmitting}
              className="border-border focus:border-primary flex-1"
            />
            <Select
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              disabled={isSubmitting}
              className="border-border w-28"
            >
              <option value="ADA">ADA</option>
              <option value="USDC">USDC</option>
              <option value="DJED">DJED</option>
              <option value="iUSD">iUSD</option>
            </Select>
          </div>
          
          {/* Quick Amount Buttons */}
          <div className="flex gap-2">
            {quickAmounts.map((amt) => (
              <Button
                key={amt}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAmount(amt.toString())}
                disabled={isSubmitting}
                className="text-xs"
              >
                {amt}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icons.Wallet className="w-4 h-4" />
            <span>Available: {balanceAda} ADA</span>
          </div>
        </div>

        {/* Fee Estimate */}
        <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Amount</span>
            <span className="font-semibold text-foreground">{amount || '0'} {asset}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Network Fee</span>
            <span className="font-semibold text-foreground">~0.17 ADA</span>
          </div>
          <div className="border-t border-primary/20 pt-3">
            <div className="flex justify-between font-bold">
              <span className="text-primary">Total</span>
              <span className="text-foreground">
                {amount ? (parseFloat(amount) + 0.17).toFixed(6) : '0.170000'} ADA
              </span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <Icons.X className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <Icons.Check className="w-4 h-4 flex-shrink-0" />
            <span>Payment sent successfully!</span>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-white"
          disabled={isSubmitting || !recipient || !amount}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Icons.Clock className="w-4 h-4 animate-spin" />
              Sending...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Icons.Send className="w-4 h-4" />
              Send Payment
            </span>
          )}
        </Button>
      </form>
    </Card>
  );
}
