'use client';

import { useMutation, UseMutationOptions, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';

/**
 * Enhanced mutation hook with built-in optimistic updates and loading state management
 * 
 * This hook wraps useMutation and tracks optimistic state separately.
 * Use the standard onMutate, onSuccess, onError, and onSettled callbacks
 * to implement optimistic updates.
 */
export function useOptimisticMutation<
  TData = unknown,
  TError = Error,
  TVariables = void,
  TContext = unknown
>(
  options: UseMutationOptions<TData, TError, TVariables, TContext> & {
    loadingMessage?: string;
    successMessage?: string;
    errorMessage?: string;
  }
) {
  const [isOptimistic, setIsOptimistic] = useState(false);

  const mutation = useMutation<TData, TError, TVariables, TContext>(options);

  // Track optimistic state based on mutation state
  useEffect(() => {
    if (mutation.isPending) {
      setIsOptimistic(true);
      return;
    }
    
    // Keep optimistic state for a brief moment after mutation completes
    const timer = setTimeout(() => setIsOptimistic(false), 100);
    return () => clearTimeout(timer);
  }, [mutation.isPending]);

  return {
    ...mutation,
    isOptimistic,
    isLoading: mutation.isPending || isOptimistic,
  };
}

/**
 * Hook for managing multiple concurrent mutations with loading states
 */
export function useMutationQueue() {
  const [queue, setQueue] = useState<Set<string>>(new Set());

  const addToQueue = (id: string) => {
    setQueue((prev) => new Set(prev).add(id));
  };

  const removeFromQueue = (id: string) => {
    setQueue((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  return {
    queue,
    addToQueue,
    removeFromQueue,
    isProcessing: queue.size > 0,
    queueSize: queue.size,
  };
}

/**
 * Hook for managing optimistic updates with automatic rollback
 */
export function useOptimisticUpdate<T>(queryKey: unknown[]) {
  const queryClient = useQueryClient();

  const update = async (updater: (old: T | undefined) => T) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey });

    // Snapshot the previous value
    const snapshot = queryClient.getQueryData<T>(queryKey);

    // Optimistically update
    queryClient.setQueryData<T>(queryKey, updater);

    return {
      snapshot,
      rollback: () => {
        if (snapshot !== undefined) {
          queryClient.setQueryData<T>(queryKey, snapshot);
        }
      },
    };
  };

  const rollback = (snapshot: T | undefined) => {
    if (snapshot !== undefined) {
      queryClient.setQueryData<T>(queryKey, snapshot);
    }
  };

  return { update, rollback };
}
