'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WalletConnector } from '@/components/wallet/WalletConnector';
import { useWalletStore } from '@/stores/wallet';
import { cn } from '@/lib/utils';

const mainNavigation = [
  { name: 'Features', href: '#features' },
  { name: 'Docs', href: 'http://localhost:3001/api/docs', external: true },
  { name: 'Blog', href: '/blog' },
  { name: 'Support', href: '/support' },
];

const appNavigation = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Payments', href: '/payments' },
  { name: 'Payroll', href: '/payroll' },
  { name: 'Treasury', href: '/treasury' },
];

export function Header() {
  const pathname = usePathname();
  const isConnected = useWalletStore((state) => state.isConnected);
  const isHomePage = pathname === '/';
  const isAppPage = pathname?.startsWith('/dashboard') || pathname?.startsWith('/payments') || pathname?.startsWith('/payroll') || pathname?.startsWith('/treasury');

  return (
    <header className={cn(
      "fixed top-6 z-50 w-[95%] max-w-7xl transition-all duration-300",
      isAppPage ? "left-[calc(50%+144px)] -translate-x-1/2" : "left-1/2 -translate-x-1/2"
    )}>
      <div className="glass border border-purple-500/20 rounded-[50px] px-8 py-4 backdrop-blur-xl bg-black/40">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <img 
                src="/images/icons/icon.png" 
                alt="CardanoPay Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-display text-[26px] font-bold tracking-tight">
              <span className="text-white">Cardano</span>
              <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">Pay</span>
            </span>
          </Link>
          
          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center space-x-8 absolute left-1/2 -translate-x-1/2">
            {isHomePage && mainNavigation.map((item) => (
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] font-semibold text-gray-300 hover:text-purple-400 transition-colors"
                >
                  {item.name}
                </a>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[15px] font-semibold text-gray-300 hover:text-purple-400 transition-colors"
                >
                  {item.name}
                </a>
              )
            ))}
            
            {isAppPage && appNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href as any}
                className={cn(
                  'text-[15px] font-semibold transition-all relative group',
                  pathname?.startsWith(item.href)
                    ? 'text-purple-400'
                    : 'text-gray-300 hover:text-purple-400'
                )}
              >
                {item.name}
                {pathname?.startsWith(item.href) && (
                  <span className="absolute -bottom-2 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full" />
                )}
              </Link>
            ))}
          </nav>
          
          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {isConnected ? (
              <Link href="/dashboard">
                <button className="px-7 py-3 rounded-full border-2 border-purple-500 text-purple-400 text-[15px] font-bold hover:bg-purple-500/10 hover:scale-105 transition-all">
                  Dashboard
                </button>
              </Link>
            ) : (
              <WalletConnector showIcon={isHomePage} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
