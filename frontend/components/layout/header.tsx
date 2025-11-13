'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WalletConnector } from '@/components/wallet/wallet-connector';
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
  const isHomePage = pathname === '/';
  const isAppPage = pathname?.startsWith('/dashboard') || pathname?.startsWith('/payments') || pathname?.startsWith('/payroll') || pathname?.startsWith('/treasury');

  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl">
      <div className="glass border border-purple-500/20 rounded-[50px] px-8 py-4 backdrop-blur-xl bg-black/40">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center glow">
              <span className="font-display text-white font-bold text-2xl">C</span>
            </div>
            <span className="font-display text-[26px] font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent tracking-tight">
              CardanoPay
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
            {isHomePage ? (
              <Link href="/dashboard">
                <button className="px-7 py-3 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-white text-[15px] font-bold hover:shadow-lg hover:shadow-purple-500/50 hover:scale-105 transition-all">
                  Launch App
                </button>
              </Link>
            ) : (
              <WalletConnector />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
