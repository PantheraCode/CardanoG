import type { Metadata } from 'next';
import { Josefin_Sans, Nunito_Sans } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '@/components/providers/query-provider';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { WalletProvider } from '@/components/providers/wallet-provider';
import { ToastProvider } from '@/components/providers/toast-provider';
import { NotificationContainer } from '@/components/ui/notification';
import { SkipNav } from '@/components/layout/skip-nav';
import { KeyboardShortcuts } from '@/components/layout/keyboard-shortcuts';

const josefinSans = Josefin_Sans({
  subsets: ['latin'],
  variable: '--font-josefin',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'CardanoPay',
  description: 'Enterprise-level decentralized payroll and remittance platform on Cardano',
};

import { Header } from '@/components/layout/header';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className={`${josefinSans.variable} ${nunitoSans.variable} bg-black text-white antialiased`}>
        <SkipNav />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
          <QueryProvider>
            <WalletProvider>
              <Header />
              {children}
              <NotificationContainer />
              <ToastProvider />
              <KeyboardShortcuts />
            </WalletProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
