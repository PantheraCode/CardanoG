'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface ScheduledPayment {
  id: string;
  name: string;
  recipient: string;
  amount: string;
  asset: string;
  scheduledDate: Date;
  scheduledTime: string;
  status: 'scheduled' | 'processing' | 'completed' | 'cancelled';
  note?: string;
}

export function ScheduledPayments() {
  const [payments, setPayments] = useState<ScheduledPayment[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newPayment, setNewPayment] = useState({
    name: '',
    recipient: '',
    amount: '',
    asset: 'ADA',
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: '12:00',
    note: '',
  });

  const handleCreate = () => {
    if (newPayment.name && newPayment.recipient && newPayment.amount) {
      const payment: ScheduledPayment = {
        id: Date.now().toString(),
        ...newPayment,
        scheduledDate: new Date(`${newPayment.scheduledDate}T${newPayment.scheduledTime}`),
        status: 'scheduled',
      };
      setPayments([...payments, payment]);
      setNewPayment({
        name: '',
        recipient: '',
        amount: '',
        asset: 'ADA',
        scheduledDate: new Date().toISOString().split('T')[0],
        scheduledTime: '12:00',
        note: '',
      });
      setIsCreating(false);
    }
  };

  const cancelPayment = (id: string) => {
    setPayments(payments.map(p => 
      p.id === id ? { ...p, status: 'cancelled' as const } : p
    ));
  };

  const deletePayment = (id: string) => {
    setPayments(payments.filter(p => p.id !== id));
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 12)}...${address.slice(-8)}`;
  };

  const getTimeUntil = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    
    if (diff < 0) return 'Overdue';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `in ${days}d ${hours}h`;
    if (hours > 0) return `in ${hours}h ${minutes}m`;
    return `in ${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const upcomingPayments = payments.filter(p => p.status === 'scheduled').sort((a, b) => 
    a.scheduledDate.getTime() - b.scheduledDate.getTime()
  );
  const completedPayments = payments.filter(p => p.status === 'completed' || p.status === 'cancelled');

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Scheduled Payments</h2>
            <p className="text-sm text-muted-foreground mt-1">Schedule payments for future dates</p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Icons.Plus className="w-4 h-4" />
                Schedule Payment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Schedule New Payment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Payment Name</label>
                  <Input
                    placeholder="e.g., Quarterly Tax Payment"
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
                    <label className="text-sm font-medium text-foreground mb-2 block">Date</label>
                    <Input
                      type="date"
                      value={newPayment.scheduledDate}
                      onChange={(e) => setNewPayment({ ...newPayment, scheduledDate: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Time</label>
                    <Input
                      type="time"
                      value={newPayment.scheduledTime}
                      onChange={(e) => setNewPayment({ ...newPayment, scheduledTime: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Note (Optional)</label>
                  <Input
                    placeholder="Add a note..."
                    value={newPayment.note}
                    onChange={(e) => setNewPayment({ ...newPayment, note: e.target.value })}
                  />
                </div>
                <Button onClick={handleCreate} className="w-full">
                  Schedule Payment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Payments List */}
        {payments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Icons.Clock className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No scheduled payments</h3>
            <p className="text-muted-foreground mb-4">Schedule payments for future dates and times</p>
            <Button onClick={() => setIsCreating(true)} className="gap-2">
              <Icons.Plus className="w-4 h-4" />
              Schedule First Payment
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Upcoming */}
            {upcomingPayments.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">UPCOMING PAYMENTS</h3>
                <div className="space-y-3">
                  {upcomingPayments.map((payment) => (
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
                              <span className="text-muted-foreground">Scheduled: </span>
                              <span className="font-semibold text-foreground">
                                {payment.scheduledDate.toLocaleDateString()} at {payment.scheduledTime}
                              </span>
                            </div>
                            <div className="px-2 py-1 rounded-md bg-blue-50 text-blue-600 text-xs font-medium">
                              {getTimeUntil(payment.scheduledDate)}
                            </div>
                          </div>
                          {payment.note && (
                            <p className="text-xs text-muted-foreground mt-2 italic">{payment.note}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => cancelPayment(payment.id)}
                            className="gap-2"
                          >
                            <Icons.X className="w-4 h-4" />
                            Cancel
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
              </div>
            )}

            {/* Completed/Cancelled */}
            {completedPayments.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">PAST PAYMENTS</h3>
                <div className="space-y-2">
                  {completedPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="p-3 rounded-lg border border-border bg-gray-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-foreground text-sm">{payment.name}</p>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(payment.status)}`}>
                              {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {payment.scheduledDate.toLocaleDateString()} • {payment.amount} {payment.asset}
                          </p>
                        </div>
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
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
