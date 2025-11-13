'use client';

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fullScreen?: boolean;
}

export function LoadingState({
  message = 'Loading...',
  size = 'md',
  className,
  fullScreen = false,
}: LoadingStateProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const content = (
    <div
      className={cn('flex flex-col items-center justify-center gap-3', className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2 className={cn('animate-spin text-primary', sizeClasses[size])} aria-hidden="true" />
      {message && (
        <p className={cn('text-muted-foreground', textSizeClasses[size])}>{message}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Loading"
      >
        {content}
      </div>
    );
  }

  return content;
}

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  children: React.ReactNode;
}

export function LoadingOverlay({ isLoading, message, children }: LoadingOverlayProps) {
  return (
    <div className="relative">
      {children}
      {isLoading && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <LoadingState message={message} size="md" />
        </div>
      )}
    </div>
  );
}

interface InlineLoadingProps {
  isLoading: boolean;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function InlineLoading({ isLoading, message, size = 'sm' }: InlineLoadingProps) {
  if (!isLoading) return null;

  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite" aria-busy="true">
      <Loader2
        className={cn('animate-spin text-primary', size === 'sm' ? 'h-4 w-4' : 'h-5 w-5')}
        aria-hidden="true"
      />
      {message && <span className="text-sm text-muted-foreground">{message}</span>}
    </div>
  );
}

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-muted', className)}
      aria-hidden="true"
    />
  );
}

interface SkeletonListProps {
  count?: number;
  itemClassName?: string;
  containerClassName?: string;
}

export function SkeletonList({
  count = 3,
  itemClassName,
  containerClassName,
}: SkeletonListProps) {
  return (
    <div className={cn('space-y-3', containerClassName)} role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className={cn('h-16 w-full', itemClassName)} />
      ))}
    </div>
  );
}
