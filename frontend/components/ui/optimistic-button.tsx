'use client';

import { useState } from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { Loader2, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OptimisticButtonProps extends ButtonProps {
  isLoading?: boolean;
  isOptimistic?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  loadingText?: string;
  successText?: string;
  errorText?: string;
  showStatusIcon?: boolean;
}

export function OptimisticButton({
  children,
  isLoading = false,
  isOptimistic = false,
  isSuccess = false,
  isError = false,
  loadingText,
  successText,
  errorText,
  showStatusIcon = true,
  disabled,
  className,
  ...props
}: OptimisticButtonProps) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  // Show success state briefly
  if (isSuccess && !showSuccess) {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  }

  // Show error state briefly
  if (isError && !showError) {
    setShowError(true);
    setTimeout(() => setShowError(false), 3000);
  }

  const isProcessing = isLoading || isOptimistic;
  const isDisabled = disabled || isProcessing;

  let content = children;
  let icon = null;

  if (isProcessing) {
    content = loadingText || children;
    icon = <Loader2 className="h-4 w-4 animate-spin" />;
  } else if (showSuccess) {
    content = successText || children;
    icon = showStatusIcon ? <Check className="h-4 w-4" /> : null;
  } else if (showError) {
    content = errorText || children;
    icon = showStatusIcon ? <X className="h-4 w-4" /> : null;
  }

  return (
    <Button
      {...props}
      disabled={isDisabled}
      className={cn(
        'transition-all',
        showSuccess && 'bg-green-600 hover:bg-green-700',
        showError && 'bg-red-600 hover:bg-red-700',
        isOptimistic && 'opacity-75',
        className
      )}
    >
      {icon && <span className="mr-2">{icon}</span>}
      {content}
    </Button>
  );
}

interface OptimisticActionProps {
  onAction: () => Promise<void>;
  children: (props: {
    execute: () => void;
    isLoading: boolean;
    isOptimistic: boolean;
    isSuccess: boolean;
    isError: boolean;
    error: Error | null;
  }) => React.ReactNode;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function OptimisticAction({
  onAction,
  children,
  onSuccess,
  onError,
}: OptimisticActionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isOptimistic, setIsOptimistic] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = async () => {
    setIsLoading(true);
    setIsOptimistic(true);
    setIsSuccess(false);
    setIsError(false);
    setError(null);

    try {
      await onAction();
      setIsSuccess(true);
      onSuccess?.();
    } catch (err) {
      setIsError(true);
      const error = err instanceof Error ? err : new Error('An error occurred');
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
      setIsOptimistic(false);
    }
  };

  return <>{children({ execute, isLoading, isOptimistic, isSuccess, isError, error })}</>;
}
