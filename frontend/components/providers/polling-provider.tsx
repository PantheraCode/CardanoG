'use client';

import { useTransactionPolling } from '@/hooks/use-transaction-polling';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Provider component that initializes transaction polling
 * Automatically polls for pending transaction updates when user is authenticated
 */
export function PollingProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Initialize polling - only active when authenticated
  useTransactionPolling(isAuthenticated);

  return <>{children}</>;
}
