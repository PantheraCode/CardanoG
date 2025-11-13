'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreateTreasury } from '@/hooks/use-treasury';
import type { SignerInput } from '@cardanopay/shared';
import { Trash2, Plus } from 'lucide-react';

export function TreasuryCreationForm() {
  const router = useRouter();
  const createTreasury = useCreateTreasury();

  const [signers, setSigners] = useState<SignerInput[]>([
    { address: '', role: 'ADMIN' },
  ]);
  const [threshold, setThreshold] = useState<number>(1);
  const [spendingLimit, setSpendingLimit] = useState<string>('');
  const [timeWindow, setTimeWindow] = useState<string>('');
  const [error, setError] = useState<string>('');

  const addSigner = () => {
    setSigners([...signers, { address: '', role: 'APPROVER' }]);
  };

  const removeSigner = (index: number) => {
    if (signers.length > 1) {
      setSigners(signers.filter((_, i) => i !== index));
    }
  };

  const updateSigner = (index: number, field: 'address' | 'role', value: string) => {
    const updated = [...signers];
    updated[index] = { ...updated[index], [field]: value };
    setSigners(updated);
  };

  const validateForm = (): boolean => {
    setError('');

    // Validate signers
    if (signers.length === 0) {
      setError('At least one signer is required');
      return false;
    }

    for (const signer of signers) {
      if (!signer.address.trim()) {
        setError('All signer addresses must be filled');
        return false;
      }
      if (!signer.address.startsWith('addr')) {
        setError('Invalid Cardano address format');
        return false;
      }
    }

    // Validate at least one admin
    const hasAdmin = signers.some((s) => s.role === 'ADMIN');
    if (!hasAdmin) {
      setError('At least one signer must have Admin role');
      return false;
    }

    // Validate threshold
    if (threshold < 1 || threshold > signers.length) {
      setError(`Threshold must be between 1 and ${signers.length}`);
      return false;
    }

    // Validate spending limit if provided
    if (spendingLimit && (isNaN(parseFloat(spendingLimit)) || parseFloat(spendingLimit) <= 0)) {
      setError('Spending limit must be a positive number');
      return false;
    }

    // Validate time window if provided
    if (timeWindow && (isNaN(parseInt(timeWindow)) || parseInt(timeWindow) <= 0)) {
      setError('Time window must be a positive number');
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
      const data = {
        signers,
        threshold,
        spendingLimit: spendingLimit ? spendingLimit : undefined,
        timeWindow: timeWindow ? parseInt(timeWindow) : undefined,
      };

      const result = await createTreasury.mutateAsync(data);
      router.push(('/treasury/' + result.id) as any);
    } catch (err: any) {
      setError(err.message || 'Failed to create treasury');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Treasury Wallet</CardTitle>
        <CardDescription>
          Set up a multi-signature treasury wallet with configurable approval threshold
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Signers Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Signers</label>
              <Button type="button" variant="outline" size="sm" onClick={addSigner}>
                <Plus className="h-4 w-4 mr-2" />
                Add Signer
              </Button>
            </div>

            {signers.map((signer, index) => (
              <div key={index} className="flex gap-2 items-start">
                <div className="flex-1 space-y-2">
                  <Input
                    placeholder="Cardano address (addr...)"
                    value={signer.address}
                    onChange={(e) => updateSigner(index, 'address', e.target.value)}
                    required
                  />
                  <select
                    value={signer.role}
                    onChange={(e) => updateSigner(index, 'role', e.target.value)}
                    className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                  >
                    <option value="ADMIN">Admin (can add/remove signers)</option>
                    <option value="APPROVER">Approver (can approve proposals)</option>
                    <option value="PROPOSER">Proposer (can create proposals)</option>
                  </select>
                </div>
                {signers.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSigner(index)}
                    className="mt-1"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Threshold */}
          <div className="space-y-2">
            <label htmlFor="threshold" className="text-sm font-medium">
              Approval Threshold
            </label>
            <Input
              id="threshold"
              type="number"
              min={1}
              max={signers.length}
              value={threshold}
              onChange={(e) => setThreshold(parseInt(e.target.value) || 1)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Number of approvals required to execute transactions (max: {signers.length})
            </p>
          </div>

          {/* Spending Limit (Optional) */}
          <div className="space-y-2">
            <label htmlFor="spendingLimit" className="text-sm font-medium">
              Spending Limit (Optional)
            </label>
            <Input
              id="spendingLimit"
              type="text"
              placeholder="e.g., 10000.000000"
              value={spendingLimit}
              onChange={(e) => setSpendingLimit(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Maximum amount per transaction in ADA
            </p>
          </div>

          {/* Time Window (Optional) */}
          <div className="space-y-2">
            <label htmlFor="timeWindow" className="text-sm font-medium">
              Time Window (Optional)
            </label>
            <Input
              id="timeWindow"
              type="number"
              placeholder="e.g., 86400 (24 hours)"
              value={timeWindow}
              onChange={(e) => setTimeWindow(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Time window in seconds for spending limit enforcement
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={createTreasury.isPending}
              className="flex-1"
            >
              {createTreasury.isPending ? 'Creating...' : 'Create Treasury'}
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
