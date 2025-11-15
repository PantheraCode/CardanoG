'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useWalletStore } from '@/stores/wallet-store';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { name: 'Home', href: '/', icon: Icons.Home },
  { name: 'Dashboard', href: '/dashboard', icon: Icons.Chart },
  { name: 'Payments', href: '/payments', icon: Icons.Send },
  { name: 'Payroll', href: '/payroll', icon: Icons.Users },
  { name: 'Treasury', href: '/treasury', icon: Icons.Wallet },
];

interface SidebarProps {
  onCollapseChange?: (collapsed: boolean) => void;
}

export function Sidebar({ onCollapseChange }: SidebarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const { address, balance, disconnect } = useWalletStore();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    onCollapseChange?.(isCollapsed && !isHovered);
  }, [isCollapsed, isHovered, onCollapseChange]);

  if (!mounted) return null;
  
  const isExpanded = !isCollapsed || isHovered;

  const balanceAda = balance?.ada || '0.000000';
  const shortAddress = address 
    ? `${address.slice(0, 8)}...${address.slice(-6)}`
    : '';

  const handleDisconnect = () => {
    disconnect();
    router.push('/');
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r transition-all duration-300 ease-in-out group',
          'bg-white',
          'border-border shadow-sm',
          isExpanded ? 'w-72' : 'w-20'
        )}
      >
        
        <div className="flex flex-col h-full relative z-10">
          {/* Header */}
          <div className="h-20 flex items-center justify-between gap-3 px-6 border-b border-border bg-white">
            <div
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="flex items-center gap-3 group/logo min-w-0 flex-1 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-primary/10 p-2 flex items-center justify-center transition-all duration-300 group-hover/logo:scale-110 group-hover/logo:shadow-lg group-hover/logo:shadow-primary/30">
                <img 
                  src="/images/icons/icon.svg" 
                  alt="CardanoPay Logo" 
                  className="w-full h-full object-contain"
                />
              </div>
              {isExpanded && (
                <span className="font-display text-2xl font-bold tracking-tight truncate">
                  <span className="text-foreground">Cardano</span>
                  <span className="text-primary">Pay</span>
                </span>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
            {navItems.map((item, index) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group/nav relative overflow-hidden',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-primary/10 border border-transparent hover:border-primary/20',
                    !isExpanded && 'justify-center'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Icon className={cn(
                    'w-5 h-5 transition-transform relative z-10',
                    isActive && 'scale-110',
                    !isActive && 'group-hover/nav:scale-110'
                  )} />
                  {isExpanded && (
                    <span className="font-medium relative z-10">{item.name}</span>
                  )}
                  {isActive && isExpanded && (
                    <div className="ml-auto w-2 h-2 rounded-full bg-white animate-pulse relative z-10" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Wallet Info & Disconnect */}
          <div className="border-t border-border p-4 space-y-3 bg-white">
            {/* Balance Display */}
            {isExpanded && (
              <div className="px-4 py-3 bg-primary/5 border border-primary/20 rounded-xl space-y-2 hover:border-primary/30 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Available Balance</span>
                  <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icons.Wallet className="w-3.5 h-3.5 text-primary" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-foreground font-display">
                    ₳{parseFloat(balanceAda).toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ${(parseFloat(balanceAda) * 0.35).toFixed(2)} USD
                  </p>
                </div>
              </div>
            )}

            {!isExpanded && (
              <div className="flex justify-center py-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 hover:scale-110 transition-all">
                  <Icons.Wallet className="w-5 h-5 text-primary" />
                </div>
              </div>
            )}

            {/* Wallet Address */}
            {isExpanded && (
              <div className="px-4 py-2 bg-green-50 border border-green-200 rounded-lg hover:border-green-300 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs text-muted-foreground font-medium">Connected</span>
                </div>
                <p className="text-xs font-mono text-muted-foreground mt-1 truncate">
                  {shortAddress}
                </p>
              </div>
            )}

            {/* Disconnect Button */}
            <Button
              onClick={handleDisconnect}
              className={cn(
                'w-full bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 transition-all',
                !isExpanded && 'px-0'
              )}
            >
              <Icons.LogOut className={cn('w-4 h-4', isExpanded && 'mr-2')} />
              {isExpanded && 'Disconnect'}
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
