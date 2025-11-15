'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWalletStore } from '@/stores/wallet-store';
import { Sidebar } from './sidebar';
import { BackgroundOrbs } from '@/components/ui/orbs';
import { Card } from '@/components/ui/card';
import { Icons } from '@/components/ui/icons';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const { isConnected, wallet, preferredWallet, autoReconnect } = useWalletStore();
  const [mounted, setMounted] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Auto-reconnect if user has a preferred wallet
    if (preferredWallet && !wallet) {
      autoReconnect();
    }
  }, [preferredWallet, wallet, autoReconnect]);

  if (!mounted) {
    return null;
  }

  // Redirect to home if not connected
  if (!isConnected || !wallet) {
    return (
      <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
        <BackgroundOrbs />
        <div className="container max-w-2xl py-32 relative z-10">
          <Card className="bg-card border border-primary/20 p-12 text-center hover:border-primary/40 hover:bg-primary/5 transition-all animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="w-20 h-20 rounded-full bg-primary/20 mx-auto mb-6 flex items-center justify-center animate-pulse">
              <Icons.Wallet className="w-10 h-10 text-primary" />
            </div>
            <h2 className="font-display text-4xl font-bold mb-4 text-foreground tracking-tight">
              Connect Your Wallet
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Please connect your Cardano wallet to access this page
            </p>
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary text-foreground rounded-lg font-medium transition-all hover:scale-105"
            >
              <Icons.ArrowLeft className="w-4 h-4" />
              Go to Home
            </button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar onCollapseChange={setIsCollapsed} />
      <main 
        className="min-h-screen transition-all duration-300"
        style={{ marginLeft: isCollapsed ? '5rem' : '18rem' }}
      >
        {children}
      </main>
    </div>
  );
}
