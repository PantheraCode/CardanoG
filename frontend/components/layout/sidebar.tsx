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
  { name: 'Dashboard', href: '/dashboard', icon: Icons.Chart },
  { name: 'Payments', href: '/payments', icon: Icons.Send },
  { name: 'Payroll', href: '/payroll', icon: Icons.Users },
  { name: 'Treasury', href: '/treasury', icon: Icons.Wallet },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { address, balance, disconnect } = useWalletStore();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const balanceAda = balance?.ada || '0.000000';
  const shortAddress = address 
    ? `${address.slice(0, 8)}...${address.slice(-6)}`
    : '';

  const handleDisconnect = () => {
    disconnect();
    router.push('/');
  };

  return (
    <div className={cn('transition-all duration-300', isCollapsed ? 'ml-20' : 'ml-72')}>
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen bg-gray-900/95 backdrop-blur-xl border-r border-gray-800 transition-all duration-300 ease-in-out',
          isCollapsed ? 'w-20' : 'w-72'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-gray-800">
            {!isCollapsed && (
              <Link 
                href="/" 
                className="font-display text-2xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent tracking-tight animate-in fade-in duration-300"
              >
                CardanoPay
              </Link>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
            >
              {isCollapsed ? (
                <Icons.Menu className="w-5 h-5" />
              ) : (
                <Icons.X className="w-5 h-5" />
              )}
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item, index) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group animate-in fade-in slide-in-from-left-4',
                    isActive
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800',
                    isCollapsed && 'justify-center'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Icon className={cn(
                    'w-5 h-5 transition-transform',
                    isActive && 'scale-110',
                    !isActive && 'group-hover:scale-110'
                  )} />
                  {!isCollapsed && (
                    <span className="font-medium">{item.name}</span>
                  )}
                  {isActive && !isCollapsed && (
                    <div className="ml-auto w-2 h-2 rounded-full bg-white animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Wallet Info & Disconnect */}
          <div className="border-t border-gray-800 p-4 space-y-3">
            {/* Balance Display */}
            {!isCollapsed && (
              <div className="px-4 py-3 bg-gray-800/50 rounded-xl space-y-2 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Available Balance</span>
                  <Icons.Wallet className="w-4 h-4 text-purple-400" />
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-white font-display">
                    ₳{parseFloat(balanceAda).toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500">
                    ${(parseFloat(balanceAda) * 0.35).toFixed(2)} USD
                  </p>
                </div>
              </div>
            )}

            {isCollapsed && (
              <div className="flex justify-center py-2 animate-in fade-in">
                <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center">
                  <Icons.Wallet className="w-5 h-5 text-purple-400" />
                </div>
              </div>
            )}

            {/* Wallet Address */}
            {!isCollapsed && (
              <div className="px-4 py-2 bg-gray-800/30 rounded-lg animate-in fade-in slide-in-from-bottom-4 delay-75">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-gray-400">Connected</span>
                </div>
                <p className="text-xs font-mono text-gray-300 mt-1 truncate">
                  {shortAddress}
                </p>
              </div>
            )}

            {/* Disconnect Button */}
            <Button
              onClick={handleDisconnect}
              className={cn(
                'w-full bg-red-600/10 hover:bg-red-600/20 text-red-400 hover:text-red-300 border border-red-600/30 hover:border-red-600/50 transition-all animate-in fade-in slide-in-from-bottom-4 delay-150',
                isCollapsed && 'px-0'
              )}
            >
              <Icons.LogOut className={cn('w-4 h-4', !isCollapsed && 'mr-2')} />
              {!isCollapsed && 'Disconnect'}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}
