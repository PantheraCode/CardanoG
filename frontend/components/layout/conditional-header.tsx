'use client';

import { usePathname } from 'next/navigation';
import { Header } from './header';

export function ConditionalHeader() {
  const pathname = usePathname();
  
  // Don't show header on dashboard pages
  const isDashboardPage = pathname?.startsWith('/dashboard') || 
                          pathname?.startsWith('/payments') || 
                          pathname?.startsWith('/payroll') || 
                          pathname?.startsWith('/treasury');
  
  if (isDashboardPage) {
    return null;
  }
  
  return <Header />;
}
