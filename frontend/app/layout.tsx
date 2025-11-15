import type { Metadata } from 'next';
import { Chivo } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '@/components/providers/query-provider';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { WalletProvider } from '@/components/providers/wallet-provider';
import { NotificationContainer } from '@/components/ui/notification';
import { SkipNav } from '@/components/layout/skip-nav';
import { KeyboardShortcuts } from '@/components/layout/keyboard-shortcuts';
import { ConditionalHeader } from '@/components/layout/conditional-header';

const chivo = Chivo({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-chivo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CardanoPay',
  description: 'Enterprise-level decentralized payroll and remittance platform on Cardano',
  icons: {
    icon: '/images/icons/icon.svg',
    shortcut: '/images/icons/icon.svg',
    apple: '/images/icons/icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={chivo.variable}>
      <body className="font-sans bg-white text-black antialiased">
        <SkipNav />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} forcedTheme="light">
          <QueryProvider>
            <WalletProvider>
              <div id="main-content">
                <ConditionalHeader />
                {children}
              </div>
              <NotificationContainer />
              <KeyboardShortcuts />
            </WalletProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
