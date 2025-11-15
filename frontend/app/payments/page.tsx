'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { Icons } from '@/components/ui/icons';
import { Card } from '@/components/ui/card';

// Phase 1 & 2 Components
import { TransactionHistory } from '@/components/payments/transaction-history';
import { AddressBook } from '@/components/payments/address-book';
import { RecentRecipients } from '@/components/payments/recent-recipients';
import { PaymentTemplates } from '@/components/payments/payment-templates';
import { CurrencyConverter } from '@/components/payments/currency-converter';
import { TransactionLabels } from '@/components/payments/transaction-labels';

// Phase 3 Components
import { RecurringPayments } from '@/components/payments/recurring-payments';
import { ScheduledPayments } from '@/components/payments/scheduled-payments';
import { BatchPayments } from '@/components/payments/batch-payments';

// Send Payment Form
import { PaymentSendForm } from '@/components/payments/payment-send-form';

type Tab = 'send' | 'history' | 'recurring' | 'scheduled' | 'batch' | 'tools';

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('send');

  const tabs = [
    { id: 'send' as Tab, label: 'Send Payment', icon: 'Send' },
    { id: 'history' as Tab, label: 'History', icon: 'Clock' },
    { id: 'recurring' as Tab, label: 'Recurring', icon: 'Clock' },
    { id: 'scheduled' as Tab, label: 'Scheduled', icon: 'Calendar' },
    { id: 'batch' as Tab, label: 'Batch', icon: 'Upload' },
    { id: 'tools' as Tab, label: 'Tools', icon: 'Sparkles' },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
        <BackgroundOrbs />
        
        <div className="max-w-7xl mx-auto py-8 px-8 relative z-10 space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Icons.Send className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-4xl font-bold text-primary tracking-tight">
                Payments
              </h1>
              <p className="text-lg text-muted-foreground">
                Send, schedule, and manage your Cardano payments
              </p>
            </div>
          </div>

          {/* Tabs */}
          <Card className="bg-white border border-border p-2 shadow-sm">
            <div className="flex gap-2 overflow-x-auto">
              {tabs.map((tab) => {
                const IconComponent = Icons[tab.icon as keyof typeof Icons];
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-muted-foreground hover:bg-primary/5 hover:text-foreground'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'send' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <PaymentSendForm />
                </div>
                <div className="space-y-6">
                  <RecentRecipients onSelectRecipient={(addr) => console.log('Selected:', addr)} />
                  <CurrencyConverter onAmountChange={(amt, curr) => console.log('Convert:', amt, curr)} />
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <TransactionHistory />
            )}

            {activeTab === 'recurring' && (
              <RecurringPayments />
            )}

            {activeTab === 'scheduled' && (
              <ScheduledPayments />
            )}

            {activeTab === 'batch' && (
              <BatchPayments />
            )}

            {activeTab === 'tools' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AddressBook />
                <PaymentTemplates onUseTemplate={(template) => {
                  setActiveTab('send');
                  console.log('Using template:', template);
                }} />
                <div className="lg:col-span-2">
                  <TransactionLabels onSave={(label, note) => console.log('Label:', label, note)} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
