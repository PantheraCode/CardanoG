'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreateProposal } from '@/hooks/use-treasury';

interface ProposalCreationFormProps {
  treasuryId: string;
}

export function ProposalCreationForm({ treasuryId }: ProposalCreationFormProps) {
  const router = useRouter();
  const createProposal = useCreateProposal(treasuryId);

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState('lovelace');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const validateForm = (): boolean => {
    setError('');

    if (!recipient.trim()) {
      setError('Recipient address is required');
      return false;
    }

    if (!recipient.startsWith('addr')) {
      setError('Invalid Cardano address format');
      return false;
    }

    if (!amount.trim()) {
      setError('Amount is required');
      return false;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Amount must be a positive number');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await createProposal.mutateAsync({
        recipient,
        amount,
        asset,
        description: description.trim() || undefined,
      });

      router.push(('/treasury/' + treasuryId + '/proposals') as any);
    } catch (err: any) {
      setError(err.message || 'Failed to create proposal');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Transaction Proposal</CardTitle>
        <CardDescription>
          Propose a new transaction for treasury approval
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Recipient Address */}
          <div className="space-y-2">
            <label htmlFor="recipient" className="text-sm font-medium">
              Recipient Address *
            </label>
            <Input
              id="recipient"
              type="text"
              placeholder="addr..."
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Cardano address to receive the funds
            </p>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <label htmlFor="amount" className="text-sm font-medium">
              Amount *
            </label>
            <Input
              id="amount"
              type="text"
              placeholder="e.g., 100.000000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Amount to send (in ADA or selected asset)
            </p>
          </div>

          {/* Asset Selection */}
          <div className="space-y-2">
            <label htmlFor="asset" className="text-sm font-medium">
              Asset
            </label>
            <select
              id="asset"
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="lovelace">ADA (Lovelace)</option>
              <option value="usdc">USDC</option>
              <option value="djed">DJED</option>
              <option value="iusd">iUSD</option>
            </select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description (Optional)
            </label>
            <textarea
              id="description"
              placeholder="Describe the purpose of this transaction..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Provide context for other signers to review
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
              {error}
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={createProposal.isPending}
              className="flex-1"
            >
              {createProposal.isPending ? 'Creating...' : 'Create Proposal'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
