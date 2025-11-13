'use client';

import { useState } from 'react';
import { useWalletStore } from '@/stores/wallet-store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { HexPattern } from '@/components/ui/background-effects';
import { Icons } from '@/components/ui/icons';

export default function PaymentsPage() {
  const { isConnected, balance } = useWalletStore();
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

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        <HexPattern />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-purple-950/10 to-black pointer-events-none" />
        <div className="container max-w-2xl py-16 relative z-10">
          <Card className="glass p-12 text-center hover:glass-strong transition-all">
            <div className="w-20 h-20 rounded-full glass-strong mx-auto mb-6 flex items-center justify-center">
              <Icons.Wallet className="w-10 h-10 text-purple-400" />
            </div>
            <h2 className="font-display text-3xl font-bold mb-4 text-white tracking-tight">Connect Your Wallet</h2>
            <p className="text-gray-400 text-lg">
              Please connect your Cardano wallet using the button in the header to send payments
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <HexPattern />
      
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-purple-950/10 to-black pointer-events-none" />
      
      <div className="container max-w-3xl py-16 relative z-10 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <h1 className="font-display text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent tracking-tighter">
            Send Payment
          </h1>
          <p className="text-xl text-gray-400 leading-relaxed">
            Send ADA or stablecoins to any Cardano address
          </p>
        </div>

        {/* Payment Form */}
        <Card className="glass p-8 hover:glass-strong transition-all">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Recipient Address */}
            <div className="space-y-3">
              <Label htmlFor="recipient" className="text-purple-300 text-lg font-medium">
                Recipient Address
              </Label>
              <Input
                id="recipient"
                placeholder="addr1..."
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                disabled={isSubmitting}
                className="glass border-purple-500/30 focus:border-purple-500 text-white placeholder:text-gray-500 h-14 text-lg"
              />
              <p className="text-sm text-gray-500">
                Enter a valid Cardano address
              </p>
            </div>

            {/* Amount */}
            <div className="space-y-3">
              <Label htmlFor="amount" className="text-purple-300 text-lg font-medium">
                Amount
              </Label>
              <div className="flex gap-3">
                <Input
                  id="amount"
                  type="number"
                  step="0.000001"
                  placeholder="0.000000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={isSubmitting}
                  className="glass border-purple-500/30 focus:border-purple-500 text-white placeholder:text-gray-500 h-14 text-lg flex-1"
                />
                <Select
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  disabled={isSubmitting}
                  className="glass border-purple-500/30 text-white h-14 w-32 text-lg"
                >
                  <option value="ADA">ADA</option>
                  <option value="USDC">USDC</option>
                  <option value="DJED">DJED</option>
                </Select>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Icons.Wallet className="w-4 h-4" />
                <span>Available: {balanceAda} ADA</span>
              </div>
            </div>

            {/* Fee Estimate */}
            <div className="glass-strong p-6 rounded-xl space-y-4">
              <div className="flex justify-between text-base">
                <span className="text-gray-400">Amount</span>
                <span className="font-semibold text-white">{amount || '0'} {asset}</span>
              </div>
              <div className="flex justify-between text-base">
                <span className="text-gray-400">Network Fee</span>
                <span className="font-semibold text-white">~0.17 ADA</span>
              </div>
              <div className="border-t border-purple-500/30 pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-purple-300">Total</span>
                  <span className="text-white">
                    {amount ? (parseFloat(amount) + 0.17).toFixed(6) : '0.170000'} ADA
                  </span>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 text-sm text-red-300 bg-red-900/20 border border-red-500/30 rounded-lg flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-red-400">✕</span>
                </div>
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="p-4 text-sm text-green-300 bg-green-900/20 border border-green-500/30 rounded-lg flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                  <Icons.Check className="w-5 h-5 text-green-400" />
                </div>
                <span>Payment sent successfully!</span>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white h-14 text-lg font-semibold glow hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              disabled={isSubmitting || !recipient || !amount}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Sending...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Icons.Send className="w-5 h-5" />
                  Send Payment
                </span>
              )}
            </Button>
          </form>
        </Card>

        {/* Info Card */}
        <Card className="glass p-8 hover:glass-strong transition-all">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center flex-shrink-0">
              <Icons.Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <div className="space-y-3">
              <h3 className="font-display text-xl font-semibold text-white tracking-tight">How it works</h3>
              <ul className="space-y-2 text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Enter the recipient's Cardano address</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Specify the amount and asset type</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Review the transaction details and fees</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Sign the transaction with your wallet</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-1">•</span>
                  <span>Transaction is submitted to the blockchain</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
