import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { useNotificationStore } from '@/stores/notification-store';
import type { PayrollEntryInput } from '@cardanopay/shared';

export interface PayrollBatch {
  id: string;
  payPeriod: string;
  totalAmount: string;
  asset: string;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'SUBMITTED' | 'CONFIRMED' | 'FAILED' | 'CANCELLED';
  employeeCount: number;
  txHash?: string;
  approvalCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollBatchDetail extends PayrollBatch {
  employees: PayrollEntryInput[];
}

export interface PayrollHistoryResponse {
  batches: PayrollBatch[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface CreatePayrollBatchRequest {
  payPeriod: string;
  employees: PayrollEntryInput[];
  asset: string;
}

export interface SubmitPayrollResponse {
  batchId: string;
  unsignedTx: string;
  totalAmount: string;
  asset: string;
  employeeCount: number;
  message: string;
}

export interface RecurringSchedule {
  id: string;
  companyId: string;
  frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  dayOfWeek?: number;
  dayOfMonth?: number;
  employeeCount: number;
  asset: string;
  active: boolean;
  nextRun: string;
  createdAt: string;
}

export interface CreateRecurringScheduleRequest {
  frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  dayOfWeek?: number;
  dayOfMonth?: number;
  employees: PayrollEntryInput[];
  asset: string;
}

export function usePayrollHistory(page: number = 1, status?: string) {
  const token = useAuthStore((state) => state.token);

  return useQuery<PayrollHistoryResponse>({
    queryKey: ['payroll', 'history', page, status],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString() });
      if (status) params.append('status', status);
      return apiClient.get<PayrollHistoryResponse>(
        `/api/payroll/history?${params.toString()}`,
        token || undefined
      );
    },
    enabled: !!token,
  });
}

export function useCreatePayrollBatch() {
  const token = useAuthStore((state) => state.token);
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePayrollBatchRequest) => {
      return apiClient.post<PayrollBatchDetail>('/api/payroll/create', data, token || undefined);
    },
    onMutate: async (data) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['payroll', 'history'] });

      // Snapshot previous value
      const previousBatches = queryClient.getQueryData(['payroll', 'history']);

      // Calculate total amount
      const totalAmount = data.employees.reduce(
        (sum, emp) => sum + parseFloat(emp.amount),
        0
      ).toFixed(6);

      // Optimistically add the new batch
      const optimisticBatch: PayrollBatch = {
        id: `temp-${Date.now()}`,
        payPeriod: data.payPeriod,
        totalAmount,
        asset: data.asset,
        status: 'DRAFT',
        employeeCount: data.employees.length,
        approvalCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData(['payroll', 'history'], (old: any) => {
        if (!old) return { batches: [optimisticBatch], pagination: {} };
        return {
          ...old,
          batches: [optimisticBatch, ...old.batches],
        };
      });

      return { previousBatches };
    },
    onError: (err, _variables, context) => {
      // Rollback on error
      if (context?.previousBatches) {
        queryClient.setQueryData(['payroll', 'history'], context.previousBatches);
      }

      // Show error notification
      addNotification(
        'error',
        'Payroll Creation Failed',
        err.message || 'Failed to create payroll batch. Please try again.',
        7000
      );
    },
    onSuccess: (data, variables) => {
      // Update optimistic batch with real data
      queryClient.setQueryData(['payroll', 'history'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          batches: old.batches.map((batch: PayrollBatch) =>
            batch.id.startsWith('temp-') ? { ...batch, id: data.id } : batch
          ),
        };
      });

      // Show success notification
      addNotification(
        'success',
        'Payroll Batch Created',
        `Payroll batch for ${variables.payPeriod} with ${variables.employees.length} employees has been created.`,
        5000
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll', 'history'] });
    },
  });
}

export function useSubmitPayrollBatch() {
  const token = useAuthStore((state) => state.token);
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (batchId: string) => {
      return apiClient.post<SubmitPayrollResponse>(
        `/api/payroll/${batchId}/submit`,
        {},
        token || undefined
      );
    },
    onMutate: async (batchId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['payroll', 'history'] });

      // Snapshot previous value
      const previousBatches = queryClient.getQueryData(['payroll', 'history']);

      // Optimistically update batch status to SUBMITTED
      queryClient.setQueryData(['payroll', 'history'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          batches: old.batches.map((batch: PayrollBatch) =>
            batch.id === batchId
              ? { ...batch, status: 'SUBMITTED' as const }
              : batch
          ),
        };
      });

      return { previousBatches };
    },
    onError: (err, _variables, context) => {
      // Rollback on error
      if (context?.previousBatches) {
        queryClient.setQueryData(['payroll', 'history'], context.previousBatches);
      }

      // Show error notification
      addNotification(
        'error',
        'Payroll Submission Failed',
        err.message || 'Failed to submit payroll batch. Please try again.',
        7000
      );
    },
    onSuccess: (data) => {
      // Show success notification
      addNotification(
        'success',
        'Payroll Submitted',
        `Payroll batch with ${data.employeeCount} employees has been submitted to the blockchain.`,
        5000
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll', 'history'] });
    },
  });
}

export function useCreateRecurringSchedule() {
  const token = useAuthStore((state) => state.token);
  const { addNotification } = useNotificationStore();

  return useMutation({
    mutationFn: async (data: CreateRecurringScheduleRequest) => {
      return apiClient.post<RecurringSchedule>('/api/payroll/schedule', data, token || undefined);
    },
    onSuccess: (data) => {
      addNotification(
        'success',
        'Recurring Schedule Created',
        `${data.frequency} payroll schedule has been created for ${data.employeeCount} employees.`,
        5000
      );
    },
    onError: (err) => {
      addNotification(
        'error',
        'Schedule Creation Failed',
        err.message || 'Failed to create recurring schedule. Please try again.',
        7000
      );
    },
  });
}

export function useCancelRecurringSchedule() {
  const token = useAuthStore((state) => state.token);
  const { addNotification } = useNotificationStore();

  return useMutation({
    mutationFn: async (scheduleId: string) => {
      return apiClient.delete(`/api/payroll/schedule/${scheduleId}`, token || undefined);
    },
    onSuccess: () => {
      addNotification(
        'info',
        'Schedule Cancelled',
        'Recurring payroll schedule has been cancelled.',
        5000
      );
    },
    onError: (err) => {
      addNotification(
        'error',
        'Cancellation Failed',
        err.message || 'Failed to cancel recurring schedule. Please try again.',
        7000
      );
    },
  });
}
