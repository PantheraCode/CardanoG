# Optimistic UI Updates Implementation

This document describes the optimistic UI update patterns implemented in the CardanoPay frontend application.

## Overview

Optimistic UI updates provide instant feedback to users by updating the UI immediately when an action is triggered, before waiting for the server response. If the server request fails, the UI automatically rolls back to the previous state.

## Key Features

1. **Immediate UI Updates**: UI updates instantly when user performs an action
2. **Automatic Rollback**: Failed requests automatically revert UI to previous state
3. **Loading States**: Clear visual feedback during processing
4. **Error Handling**: Graceful error handling with user notifications

## Implementation

### Hooks with Optimistic Updates

#### 1. Payment Hook (`use-payment.ts`)

**`useSendPayment()`**
- Optimistically adds pending transaction to transaction list
- Updates wallet balance immediately (subtracts amount + estimated fee)
- Rolls back on error
- Updates with real transaction ID on success

```typescript
const sendPayment = useSendPayment();

await sendPayment.mutateAsync({
  recipient: 'addr1...',
  amount: '10.5',
  asset: 'ADA',
});
```

#### 2. Payroll Hook (`use-payroll.ts`)

**`useCreatePayrollBatch()`**
- Optimistically adds new batch to batch list with DRAFT status
- Calculates total amount from employees
- Rolls back on error
- Updates with real batch ID on success

**`useSubmitPayrollBatch()`**
- Optimistically updates batch status to SUBMITTED
- Rolls back on error
- Refetches to ensure consistency

```typescript
const createBatch = useCreatePayrollBatch();
const submitBatch = useSubmitPayrollBatch();

// Create batch
await createBatch.mutateAsync({
  payPeriod: '2024-01',
  employees: [...],
  asset: 'ADA',
});

// Submit batch
await submitBatch.mutateAsync(batchId);
```

#### 3. Treasury Hook (`use-treasury.ts`)

**`useCreateProposal()`**
- Optimistically adds new proposal to pending proposals list
- Sets initial status as PENDING
- Rolls back on error
- Updates with real proposal data on success

**`useApproveProposal()`**
- Optimistically increments approval count
- Adds user's approval to approvals list
- Updates threshold reached status
- Rolls back on error

**`useExecuteProposal()`**
- Optimistically updates proposal status to EXECUTED
- Updates treasury balance (subtracts amount)
- Rolls back both proposal and balance on error

```typescript
const createProposal = useCreateProposal(treasuryId);
const approveProposal = useApproveProposal();
const executeProposal = useExecuteProposal();

// Create proposal
await createProposal.mutateAsync({
  recipient: 'addr1...',
  amount: '100',
  asset: 'ADA',
  description: 'Team payment',
});

// Approve proposal
await approveProposal.mutateAsync({
  proposalId,
  treasuryId,
});

// Execute proposal
await executeProposal.mutateAsync({
  proposalId,
  treasuryId,
});
```

### Utility Hooks

#### `useOptimisticMutation()`

Enhanced mutation hook with built-in optimistic state tracking:

```typescript
const mutation = useOptimisticMutation({
  mutationFn: async (data) => {
    return apiClient.post('/api/endpoint', data);
  },
  onMutate: async (data) => {
    // Optimistic update logic
  },
  onError: (err, variables, context) => {
    // Rollback logic
  },
});

// Access optimistic state
mutation.isOptimistic; // true during optimistic update
mutation.isLoading; // true during mutation or optimistic update
```

#### `useMutationQueue()`

Manage multiple concurrent mutations:

```typescript
const queue = useMutationQueue();

queue.addToQueue('payment-1');
queue.removeFromQueue('payment-1');
queue.isProcessing; // true if any mutations in queue
queue.queueSize; // number of pending mutations
```

#### `useOptimisticUpdate()`

Low-level hook for manual optimistic updates:

```typescript
const { update, rollback } = useOptimisticUpdate(['transactions']);

const { snapshot, rollback: autoRollback } = await update((old) => {
  return [...old, newTransaction];
});

// Manually rollback if needed
rollback(snapshot);
```

### UI Components

#### `OptimisticButton`

Button component with built-in loading, success, and error states:

```tsx
<OptimisticButton
  isLoading={mutation.isPending}
  isSuccess={mutation.isSuccess}
  isError={mutation.isError}
  loadingText="Processing..."
  successText="Done!"
  errorText="Failed"
  showStatusIcon
>
  Submit
</OptimisticButton>
```

#### `LoadingOverlay`

Overlay component for showing loading state over content:

```tsx
<LoadingOverlay isLoading={mutation.isPending} message="Processing...">
  <YourContent />
</LoadingOverlay>
```

#### `LoadingState`

Standalone loading indicator:

```tsx
<LoadingState message="Loading..." size="md" />
<LoadingState message="Processing..." size="lg" fullScreen />
```

#### `InlineLoading`

Inline loading indicator for buttons and text:

```tsx
<InlineLoading isLoading={true} message="Saving..." size="sm" />
```

#### `Skeleton` Components

Skeleton loaders for content placeholders:

```tsx
<Skeleton className="h-16 w-full" />
<SkeletonList count={5} />
```

### Transaction Store

The transaction store includes optimistic transaction tracking:

```typescript
const store = useTransactionStore();

// Add optimistic transaction
store.addOptimisticTransaction(transaction);

// Check if transaction is optimistic
store.isOptimistic(transactionId);

// Remove optimistic transaction
store.removeOptimisticTransaction(transactionId);
```

## Best Practices

### 1. Always Cancel Outgoing Queries

```typescript
onMutate: async (data) => {
  await queryClient.cancelQueries({ queryKey: ['key'] });
  // ... rest of optimistic update
}
```

### 2. Snapshot Previous State

```typescript
onMutate: async (data) => {
  const previous = queryClient.getQueryData(['key']);
  // ... optimistic update
  return { previous };
}
```

### 3. Implement Rollback

```typescript
onError: (err, variables, context) => {
  if (context?.previous) {
    queryClient.setQueryData(['key'], context.previous);
  }
}
```

### 4. Refetch on Settled

```typescript
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: ['key'] });
}
```

### 5. Show Loading States

```tsx
<OptimisticButton
  isLoading={mutation.isPending}
  loadingText="Processing..."
>
  Submit
</OptimisticButton>
```

### 6. Handle Errors Gracefully

```typescript
try {
  await mutation.mutateAsync(data);
  addNotification({ type: 'success', message: 'Success!' });
} catch (error) {
  addNotification({ 
    type: 'error', 
    message: error.message 
  });
}
```

## Testing Optimistic Updates

### Manual Testing

1. **Success Path**: Perform action and verify UI updates immediately
2. **Error Path**: Simulate error (disconnect network) and verify rollback
3. **Loading States**: Verify loading indicators appear during processing
4. **Multiple Actions**: Test concurrent actions to ensure queue management

### Automated Testing

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useSendPayment } from '@/hooks/use-payment';

test('optimistically updates transaction list', async () => {
  const { result } = renderHook(() => useSendPayment());
  
  // Trigger mutation
  result.current.mutate({ recipient: 'addr1...', amount: '10', asset: 'ADA' });
  
  // Verify optimistic update
  await waitFor(() => {
    expect(result.current.isPending).toBe(true);
  });
  
  // Verify final state
  await waitFor(() => {
    expect(result.current.isSuccess).toBe(true);
  });
});
```

## Performance Considerations

1. **Debounce Rapid Actions**: Use debouncing for rapid user actions
2. **Limit Optimistic Updates**: Only use for user-initiated actions
3. **Cache Management**: Properly invalidate caches to prevent stale data
4. **Network Awareness**: Consider network conditions when showing optimistic updates

## Error Recovery

### Automatic Rollback

All mutations automatically roll back on error using the `onError` callback.

### User Notifications

Use the notification system to inform users of errors:

```typescript
const { addNotification } = useNotificationStore();

try {
  await mutation.mutateAsync(data);
} catch (error) {
  addNotification({
    type: 'error',
    title: 'Action Failed',
    message: error.message,
  });
}
```

### Retry Logic

For transient errors, implement retry logic:

```typescript
const mutation = useMutation({
  mutationFn: apiCall,
  retry: 3,
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
});
```

## Examples

See `frontend/components/examples/optimistic-payment-form.tsx` for a complete example of optimistic updates in action.

## Related Files

- `frontend/hooks/use-payment.ts` - Payment mutations with optimistic updates
- `frontend/hooks/use-payroll.ts` - Payroll mutations with optimistic updates
- `frontend/hooks/use-treasury.ts` - Treasury mutations with optimistic updates
- `frontend/hooks/use-optimistic-mutation.ts` - Utility hooks for optimistic updates
- `frontend/components/ui/optimistic-button.tsx` - Button component with loading states
- `frontend/components/ui/loading-state.tsx` - Loading state components
- `frontend/stores/transaction-store.ts` - Transaction store with optimistic tracking
