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
          'fixed left-0 top-0 z-40 h-screen backdrop-blur-xl border-r transition-all duration-300 ease-in-out group',
          'bg-gradient-to-b from-gray-900/95 via-gray-900/98 to-black/95',
          'border-purple-500/10 hover:border-purple-500/20',
          isExpanded ? 'w-72' : 'w-20'
        )}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        
        <div className="flex flex-col h-full relative z-10">
          {/* Header */}
          <div className="h-20 flex items-center justify-between gap-3 px-6 border-b border-purple-500/10">
            <Link 
              href="/" 
              className="flex items-center gap-3 group/logo animate-in fade-in duration-300 min-w-0 flex-1"
            >
              <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 p-2 flex items-center justify-center transition-all duration-300 group-hover/logo:scale-110 group-hover/logo:shadow-lg group-hover/logo:shadow-purple-500/30">
                <img 
                  src="/images/icons/icon.png" 
                  alt="CardanoPay Logo" 
                  className="w-full h-full object-contain"
                />
              </div>
              {isExpanded && (
                <span className="font-display text-2xl font-bold tracking-tight truncate">
                  <span className="text-white">Cardano</span>
                  <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">Pay</span>
                </span>
              )}
            </Link>
            
            {isExpanded && (
              <Button
                variant="ghost"
                size="lg"
                onClick={() => setIsCollapsed(!isCollapsed)}
                className={cn(
                  "text-gray-400 hover:text-white transition-all h-10 w-10 p-0 flex-shrink-0",
                  "hover:bg-purple-500/10 hover:border-purple-500/30 border border-transparent",
                  "hover:scale-110 hover:shadow-lg hover:shadow-purple-500/20 rounded-lg",
                  "animate-in fade-in duration-300"
                )}
              >
                <Icons.ChevronLeft className="w-6 h-6" />
              </Button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/20 scrollbar-track-transparent">
            {navItems.map((item, index) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group/nav animate-in fade-in slide-in-from-left-4 relative overflow-hidden',
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-gradient-to-r hover:from-purple-500/10 hover:to-purple-600/5 border border-transparent hover:border-purple-500/20',
                    !isExpanded && 'justify-center'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Shine effect on hover */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-400/10 to-transparent translate-x-[-100%] group-hover/nav:translate-x-[100%] transition-transform duration-700" />
                  )}
                  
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
          <div className="border-t border-purple-500/10 p-4 space-y-3">
            {/* Balance Display */}
            {isExpanded && (
              <div className="px-4 py-3 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-xl space-y-2 animate-in fade-in slide-in-from-bottom-4 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400 font-medium">Available Balance</span>
                  <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Icons.Wallet className="w-3.5 h-3.5 text-purple-400" />
                  </div>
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

            {!isExpanded && (
              <div className="flex justify-center py-2 animate-in fade-in">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center border border-purple-500/20 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/20 transition-all">
                  <Icons.Wallet className="w-5 h-5 text-purple-400" />
                </div>
              </div>
            )}

            {/* Wallet Address */}
            {isExpanded && (
              <div className="px-4 py-2 bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/20 rounded-lg animate-in fade-in slide-in-from-bottom-4 delay-75 hover:border-green-500/30 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-lg shadow-green-400/50" />
                  <span className="text-xs text-gray-400 font-medium">Connected</span>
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
                'w-full bg-gradient-to-r from-red-600/10 to-red-500/10 hover:from-red-600/20 hover:to-red-500/20 text-red-400 hover:text-red-300 border border-red-600/30 hover:border-red-600/50 transition-all animate-in fade-in slide-in-from-bottom-4 delay-150 hover:scale-105 hover:shadow-lg hover:shadow-red-500/20',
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
