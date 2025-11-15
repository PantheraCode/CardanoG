'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface RecurringPayment {
  id: string;
  name: string;
  recipient: string;
  amount: string;
  asset: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  nextPayment: Date;
  status: 'active' | 'paused' | 'completed';
  totalPaid: string;
  paymentsCount: number;
}

export function RecurringPayments() {
  const [payments, setPayments] = useState<RecurringPayment[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newPayment, setNewPayment] = useState({
    name: '',
    recipient: '',
    amount: '',
    asset: 'ADA',
    frequency: 'monthly' as const,
    startDate: new Date().toISOString().split('T')[0],
  });

  const handleCreate = () => {
    if (newPayment.name && newPayment.recipient && newPayment.amount) {
      const payment: RecurringPayment = {
        id: Date.now().toString(),
        ...newPayment,
        nextPayment: new Date(newPayment.startDate),
        status: 'active',
        totalPaid: '0',
        paymentsCount: 0,
      };
      setPayments([...payments, payment]);
      setNewPayment({
        name: '',
        recipient: '',
        amount: '',
        asset: 'ADA',
        frequency: 'monthly',
        startDate: new Date().toISOString().split('T')[0],
      });
      setIsCreating(false);
    }
  };

  const toggleStatus = (id: string) => {
    setPayments(payments.map(p => 
      p.id === id 
        ? { ...p, status: p.status === 'active' ? 'paused' : 'active' as const }
        : p
    ));
  };

  const deletePayment = (id: string) => {
    setPayments(payments.filter(p => p.id !== id));
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 12)}...${address.slice(-8)}`;
  };

  const getFrequencyLabel = (frequency: string) => {
    return frequency.charAt(0).toUpperCase() + frequency.slice(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'completed':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const activePayments = payments.filter(p => p.status === 'active');
  const pausedPayments = payments.filter(p => p.status === 'paused');

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Recurring Payments</h2>
            <p className="text-sm text-muted-foreground mt-1">Automate your regular payments</p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Icons.Plus className="w-4 h-4" />
                New Recurring Payment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Recurring Payment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Payment Name</label>
                  <Input
                    placeholder="e.g., Monthly Subscription"
                    value={newPayment.name}
                    onChange={(e) => setNewPayment({ ...newPayment, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Recipient Address</label>
                  <Input
                    placeholder="addr1..."
                    value={newPayment.recipient}
                    onChange={(e) => setNewPayment({ ...newPayment, recipient: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Amount</label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={newPayment.amount}
                      onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Asset</label>
                    <Select
                      value={newPayment.asset}
                      onChange={(e) => setNewPayment({ ...newPayment, asset: e.target.value })}
                    >
                      <option value="ADA">ADA</option>
                      <option value="USDC">USDC</option>
                      <option value="DJED">DJED</option>
                      <option value="iUSD">iUSD</option>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Frequency</label>
                    <Select
                      value={newPayment.frequency}
                      onChange={(e) => setNewPayment({ ...newPayment, frequency: e.target.value as any })}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Start Date</label>
                    <Input
                      type="date"
                      value={newPayment.startDate}
                      onChange={(e) => setNewPayment({ ...newPayment, startDate: e.target.value })}
                    />
                  </div>
                </div>
                <Button onClick={handleCreate} className="w-full">
                  Create Recurring Payment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        {payments.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-green-50 border border-green-200">
              <p className="text-sm text-green-600 font-medium">Active</p>
              <p className="text-2xl font-bold text-green-700">{activePayments.length}</p>
            </div>
            <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
              <p className="text-sm text-yellow-600 font-medium">Paused</p>
              <p className="text-2xl font-bold text-yellow-700">{pausedPayments.length}</p>
            </div>
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-sm text-blue-600 font-medium">Total Paid</p>
              <p className="text-2xl font-bold text-blue-700">
                {payments.reduce((sum, p) => sum + parseFloat(p.totalPaid || '0'), 0).toFixed(2)} ADA
              </p>
            </div>
          </div>
        )}

        {/* Payments List */}
        {payments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Icons.Clock className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No recurring payments</h3>
            <p className="text-muted-foreground mb-4">Set up automatic payments for subscriptions and bills</p>
            <Button onClick={() => setIsCreating(true)} className="gap-2">
              <Icons.Plus className="w-4 h-4" />
              Create First Recurring Payment
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-foreground">{payment.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(payment.status)}`}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200">
                        {getFrequencyLabel(payment.frequency)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground font-mono mb-2">
                      To: {formatAddress(payment.recipient)}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Amount: </span>
                        <span className="font-semibold text-foreground">{payment.amount} {payment.asset}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Next: </span>
                        <span className="font-semibold text-foreground">{payment.nextPayment.toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Paid: </span>
                        <span className="font-semibold text-foreground">{payment.paymentsCount}x</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleStatus(payment.id)}
                      className="gap-2"
                    >
                      {payment.status === 'active' ? (
                        <>
                          <Icons.X className="w-4 h-4" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Icons.Check className="w-4 h-4" />
                          Resume
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deletePayment(payment.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Icons.Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
