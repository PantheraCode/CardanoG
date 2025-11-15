'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

interface Recipient {
  address: string;
  name?: string;
  lastSent: Date;
  amount: string;
  asset: string;
}

interface RecentRecipientsProps {
  onSelectRecipient?: (address: string) => void;
}

export function RecentRecipients({ onSelectRecipient }: RecentRecipientsProps) {
  const [recipients] = useState<Recipient[]>([
    // Mock data - will be replaced with real data
  ]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 10)}...${address.slice(-6)}`;
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  if (recipients.length === 0) {
    return null; // Don't show if no recent recipients
  }

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-foreground">Recent Recipients</h3>
            <p className="text-sm text-muted-foreground">Quick access to your recent transactions</p>
          </div>
          <Button variant="ghost" size="sm" className="text-primary">
            View All
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {recipients.slice(0, 6).map((recipient, index) => (
            <button
              key={index}
              onClick={() => onSelectRecipient?.(recipient.address)}
              className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                {recipient.name ? (
                  <span className="text-primary font-bold text-sm">
                    {recipient.name[0].toUpperCase()}
                  </span>
                ) : (
                  <Icons.Send className="w-5 h-5 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm truncate">
                  {recipient.name || formatAddress(recipient.address)}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{recipient.amount} {recipient.asset}</span>
                  <span>•</span>
                  <span>{getTimeAgo(recipient.lastSent)}</span>
                </div>
              </div>
              <Icons.ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
