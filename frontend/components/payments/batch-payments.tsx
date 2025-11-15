'use client';

import { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

interface BatchPayment {
  recipient: string;
  amount: string;
  asset: string;
  note?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

export function BatchPayments() {
  const [payments, setPayments] = useState<BatchPayment[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].toLowerCase().split(',');
    
    const recipientIndex = headers.findIndex(h => h.includes('recipient') || h.includes('address'));
    const amountIndex = headers.findIndex(h => h.includes('amount'));
    const assetIndex = headers.findIndex(h => h.includes('asset') || h.includes('currency'));
    const noteIndex = headers.findIndex(h => h.includes('note') || h.includes('memo'));

    const parsedPayments: BatchPayment[] = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      return {
        recipient: values[recipientIndex] || '',
        amount: values[amountIndex] || '0',
        asset: values[assetIndex] || 'ADA',
        note: noteIndex >= 0 ? values[noteIndex] : undefined,
        status: 'pending' as const,
      };
    }).filter(p => p.recipient && parseFloat(p.amount) > 0);

    setPayments(parsedPayments);
  };

  const handleProcessBatch = async () => {
    setIsProcessing(true);
    // Simulate processing
    for (let i = 0; i < payments.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPayments(prev => prev.map((p, idx) => 
        idx === i ? { ...p, status: 'completed' as const } : p
      ));
    }
    setIsProcessing(false);
  };

  const downloadTemplate = () => {
    const template = 'Recipient Address,Amount,Asset,Note\naddr1...,100,ADA,Payment for services\naddr1...,50,USDC,Monthly subscription';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'batch-payment-template.csv';
    link.click();
  };

  const totalAmount = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
  const completedCount = payments.filter(p => p.status === 'completed').length;

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Batch Payments</h2>
            <p className="text-sm text-muted-foreground mt-1">Send payments to multiple recipients at once</p>
          </div>
          <Button variant="outline" onClick={downloadTemplate} className="gap-2">
            <Icons.Download className="w-4 h-4" />
            Download Template
          </Button>
        </div>

        {/* Upload Section */}
        {payments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Icons.Upload className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Upload CSV File</h3>
            <p className="text-muted-foreground mb-6">
              Upload a CSV file with recipient addresses and amounts
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="flex gap-3 justify-center">
              <Button onClick={() => fileInputRef.current?.click()} className="gap-2">
                <Icons.Upload className="w-4 h-4" />
                Upload CSV
              </Button>
              <Button variant="outline" onClick={downloadTemplate} className="gap-2">
                <Icons.Download className="w-4 h-4" />
                Get Template
              </Button>
            </div>
            
            {/* Instructions */}
            <div className="mt-8 p-4 rounded-lg bg-blue-50 border border-blue-200 text-left max-w-2xl mx-auto">
              <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <Icons.Bell className="w-4 h-4" />
                CSV Format Instructions
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• First row must contain headers: Recipient Address, Amount, Asset, Note</li>
                <li>• Each row represents one payment</li>
                <li>• Recipient Address: Full Cardano address (addr1...)</li>
                <li>• Amount: Numeric value (e.g., 100, 50.5)</li>
                <li>• Asset: ADA, USDC, DJED, or iUSD</li>
                <li>• Note: Optional description for the payment</li>
              </ul>
            </div>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm text-blue-600 font-medium">Total Payments</p>
                <p className="text-2xl font-bold text-blue-700">{payments.length}</p>
              </div>
              <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                <p className="text-sm text-green-600 font-medium">Completed</p>
                <p className="text-2xl font-bold text-green-700">{completedCount}</p>
              </div>
              <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                <p className="text-sm text-purple-600 font-medium">Total Amount</p>
                <p className="text-2xl font-bold text-purple-700">{totalAmount.toFixed(2)}</p>
              </div>
              <div className="p-4 rounded-lg bg-orange-50 border border-orange-200">
                <p className="text-sm text-orange-600 font-medium">Est. Fees</p>
                <p className="text-2xl font-bold text-orange-700">{(payments.length * 0.17).toFixed(2)} ADA</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={handleProcessBatch}
                disabled={isProcessing || completedCount === payments.length}
                className="gap-2"
              >
                {isProcessing ? (
                  <>
                    <Icons.Clock className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Icons.Send className="w-4 h-4" />
                    Process Batch ({payments.length} payments)
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setPayments([]);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
              >
                Clear All
              </Button>
            </div>

            {/* Payments List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {payments.map((payment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border border-border"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      payment.status === 'completed' ? 'bg-green-100' :
                      payment.status === 'processing' ? 'bg-blue-100' :
                      payment.status === 'failed' ? 'bg-red-100' :
                      'bg-gray-100'
                    }`}>
                      {payment.status === 'completed' ? (
                        <Icons.Check className="w-4 h-4 text-green-600" />
                      ) : payment.status === 'processing' ? (
                        <Icons.Clock className="w-4 h-4 text-blue-600 animate-spin" />
                      ) : payment.status === 'failed' ? (
                        <Icons.X className="w-4 h-4 text-red-600" />
                      ) : (
                        <span className="text-xs font-bold text-gray-600">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-mono text-foreground truncate">
                        {payment.recipient.slice(0, 20)}...{payment.recipient.slice(-12)}
                      </p>
                      {payment.note && (
                        <p className="text-xs text-muted-foreground italic">{payment.note}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      {payment.amount} {payment.asset}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{payment.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
