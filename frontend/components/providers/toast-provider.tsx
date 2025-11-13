'use client';

import { ToastContainer, useToasts } from '@/components/ui/toast';

export function ToastProvider() {
  const toasts = useToasts();

  return <ToastContainer toasts={toasts} onDismiss={(id) => {}} />;
}
