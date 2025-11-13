'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { useWalletStore } from '@/stores/wallet-store';
import { useNotificationStore } from '@/stores/notification-store';
import type { SignerInput } from '@cardanopay/shared';

export interface Treasury {
  id: string;
  companyId: string;
  scriptAddress: string;
  signers: SignerInput[];
  threshold: number;
  spendingLimit?: string;
  timeWindow?: number;
  createdAt: string;
}

export interface CreateTreasuryRequest {
  signers: SignerInput[];
  threshold: number;
  spendingLimit?: string;
  timeWindow?: number;
}

export interface Proposal {
  id: string;
  treasuryId: string;
  proposer: string;
  recipient: string;
  amount: string;
  asset: string;
  status: 'PENDING' | 'APPROVED' | 'EXECUTED' | 'REJECTED' | 'EXPIRED';
  description?: string;
  approvalCount: number;
  requiredApprovals: number;
  thresholdReached: boolean;
  approvals: Array<{
    approver: string;
    timestamp: string;
  }>;
  userHasApproved: boolean;
  txHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProposalRequest {
  recipient: string;
  amount: string;
  asset: string;
  description?: string;
}

export interface TreasuryBalance {
  treasuryId: string;
  scriptAddress: string;
  balances: Array<{
    asset: string;
    quantity: string;
    name?: string;
  }>;
  ada: string;
  lovelace: string;
}

export interface ExecuteProposalResponse {
  proposalId: string;
  unsignedTx: string;
  recipient: string;
  amount: string;
  asset: string;
  message: string;
}

export function useCreateTreasury() {
  const token = useAuthStore((state) => state.token);
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTreasuryRequest) => {
      return apiClient.post<Treasury>('/api/treasury/create', data, token || undefined);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['treasuries'] });
      
      addNotification(
        'success',
        'Treasury Created',
        `Multi-sig treasury with ${data.signers.length} signers and ${data.threshold} approval threshold has been created.`,
        5000
      );
    },
    onError: (err) => {
      addNotification(
        'error',
        'Treasury Creation Failed',
        err.message || 'Failed to create treasury. Please try again.',
        7000
      );
    },
  });
}

export function useTreasuryBalance(treasuryId: string | null) {
  const token = useAuthStore((state) => state.token);

  return useQuery<TreasuryBalance>({
    queryKey: ['treasury', treasuryId, 'balance'],
    queryFn: async () => {
      if (!treasuryId) throw new Error('Treasury ID required');
      return apiClient.get<TreasuryBalance>(`/api/treasury/${treasuryId}/balance`, token || undefined);
    },
    enabled: !!token && !!treasuryId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

export function usePendingProposals(treasuryId: string | null) {
  const token = useAuthStore((state) => state.token);

  return useQuery<{ treasuryId: string; proposals: Proposal[]; total: number }>({
    queryKey: ['treasury', treasuryId, 'proposals', 'pending'],
    queryFn: async () => {
      if (!treasuryId) throw new Error('Treasury ID required');
      return apiClient.get(`/api/treasury/${treasuryId}/pending`, token || undefined);
    },
    enabled: !!token && !!treasuryId,
    refetchInterval: 10000, // Refresh every 10 seconds for real-time updates
  });
}

export function useCreateProposal(treasuryId: string) {
  const token = useAuthStore((state) => state.token);
  const { address } = useWalletStore();
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProposalRequest) => {
      return apiClient.post<Proposal>(`/api/treasury/${treasuryId}/propose`, data, token || undefined);
    },
    onMutate: async (data) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['treasury', treasuryId, 'proposals'] });

      // Snapshot previous value
      const previousProposals = queryClient.getQueryData(['treasury', treasuryId, 'proposals']);

      // Optimistically add the new proposal
      const optimisticProposal: Proposal = {
        id: `temp-${Date.now()}`,
        treasuryId,
        proposer: address || '',
        recipient: data.recipient,
        amount: data.amount,
        asset: data.asset,
        status: 'PENDING',
        description: data.description,
        approvalCount: 0,
        requiredApprovals: 0,
        thresholdReached: false,
        approvals: [],
        userHasApproved: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData(['treasury', treasuryId, 'proposals', 'pending'], (old: any) => {
        if (!old) return { treasuryId, proposals: [optimisticProposal], total: 1 };
        return {
          ...old,
          proposals: [optimisticProposal, ...old.proposals],
          total: old.total + 1,
        };
      });

      return { previousProposals };
    },
    onError: (err, _variables, context) => {
      // Rollback on error
      if (context?.previousProposals) {
        queryClient.setQueryData(['treasury', treasuryId, 'proposals'], context.previousProposals);
      }

      addNotification(
        'error',
        'Proposal Creation Failed',
        err.message || 'Failed to create proposal. Please try again.',
        7000
      );
    },
    onSuccess: (data) => {
      // Update optimistic proposal with real data
      queryClient.setQueryData(['treasury', treasuryId, 'proposals', 'pending'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          proposals: old.proposals.map((proposal: Proposal) =>
            proposal.id.startsWith('temp-') ? data : proposal
          ),
        };
      });

      addNotification(
        'success',
        'Proposal Created',
        `Proposal to send ${data.amount} ${data.asset} to ${data.recipient.substring(0, 12)}... has been created.`,
        5000
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['treasury', treasuryId, 'proposals'] });
    },
  });
}

export function useApproveProposal() {
  const token = useAuthStore((state) => state.token);
  const { wallet, address } = useWalletStore();
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ proposalId, treasuryId: _treasuryId }: { proposalId: string; treasuryId: string }) => {
      if (!wallet) throw new Error('Wallet not connected');

      // Sign approval message
      const message = `Approve proposal ${proposalId}`;
      const signature = await wallet.api.signData(
        await wallet.api.getChangeAddress(),
        Buffer.from(message).toString('hex')
      );

      return apiClient.post(
        `/api/treasury/proposal/${proposalId}/approve`,
        { signature: signature.signature },
        token || undefined
      );
    },
    onMutate: async ({ proposalId, treasuryId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['treasury', treasuryId, 'proposals'] });

      // Snapshot previous value
      const previousProposals = queryClient.getQueryData(['treasury', treasuryId, 'proposals', 'pending']);

      // Optimistically update the proposal
      queryClient.setQueryData(['treasury', treasuryId, 'proposals', 'pending'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          proposals: old.proposals.map((proposal: Proposal) => {
            if (proposal.id === proposalId) {
              const newApprovalCount = proposal.approvalCount + 1;
              const thresholdReached = newApprovalCount >= proposal.requiredApprovals;
              return {
                ...proposal,
                approvalCount: newApprovalCount,
                thresholdReached,
                userHasApproved: true,
                approvals: [
                  ...proposal.approvals,
                  { approver: address || '', timestamp: new Date().toISOString() },
                ],
              };
            }
            return proposal;
          }),
        };
      });

      return { previousProposals };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousProposals) {
        queryClient.setQueryData(
          ['treasury', variables.treasuryId, 'proposals', 'pending'],
          context.previousProposals
        );
      }

      addNotification(
        'error',
        'Approval Failed',
        err.message || 'Failed to approve proposal. Please try again.',
        7000
      );
    },
    onSuccess: () => {
      addNotification(
        'success',
        'Proposal Approved',
        'Your approval has been recorded. The proposal can be executed once the threshold is reached.',
        5000
      );
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ['treasury', variables.treasuryId, 'proposals'] });
    },
  });
}

export function useExecuteProposal() {
  const token = useAuthStore((state) => state.token);
  const { wallet } = useWalletStore();
  const { addNotification } = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ proposalId, treasuryId: _treasuryId }: { proposalId: string; treasuryId: string }) => {
      if (!wallet) throw new Error('Wallet not connected');

      // Step 1: Build unsigned transaction
      const response = await apiClient.post<ExecuteProposalResponse>(
        `/api/treasury/proposal/${proposalId}/execute`,
        {},
        token || undefined
      );

      // Step 2: Sign transaction with wallet
      const signedTx = await wallet.api.signTx(response.unsignedTx, false);

      // Step 3: Submit signed transaction
      await apiClient.post(
        `/api/treasury/proposal/${proposalId}/submit`,
        { signedTx },
        token || undefined
      );

      return response;
    },
    onMutate: async ({ proposalId, treasuryId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['treasury', treasuryId, 'proposals'] });
      await queryClient.cancelQueries({ queryKey: ['treasury', treasuryId, 'balance'] });

      // Snapshot previous values
      const previousProposals = queryClient.getQueryData(['treasury', treasuryId, 'proposals', 'pending']);
      const previousBalance = queryClient.getQueryData(['treasury', treasuryId, 'balance']);

      // Optimistically update proposal status to EXECUTED
      queryClient.setQueryData(['treasury', treasuryId, 'proposals', 'pending'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          proposals: old.proposals.map((proposal: Proposal) =>
            proposal.id === proposalId
              ? { ...proposal, status: 'EXECUTED' as const }
              : proposal
          ),
        };
      });

      // Optimistically update treasury balance
      queryClient.setQueryData(['treasury', treasuryId, 'balance'], (old: any) => {
        if (!old) return old;
        
        // Find the proposal to get amount
        const proposal = (previousProposals as any)?.proposals?.find(
          (p: Proposal) => p.id === proposalId
        );
        
        if (!proposal) return old;

        // Update balance based on asset
        if (proposal.asset === 'ADA') {
          const amountInLovelace = BigInt(parseFloat(proposal.amount) * 1_000_000);
          const newLovelace = BigInt(old.lovelace) - amountInLovelace;
          return {
            ...old,
            lovelace: newLovelace.toString(),
            ada: (Number(newLovelace) / 1_000_000).toFixed(6),
          };
        }

        return old;
      });

      return { previousProposals, previousBalance };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousProposals) {
        queryClient.setQueryData(
          ['treasury', variables.treasuryId, 'proposals', 'pending'],
          context.previousProposals
        );
      }
      if (context?.previousBalance) {
        queryClient.setQueryData(
          ['treasury', variables.treasuryId, 'balance'],
          context.previousBalance
        );
      }

      addNotification(
        'error',
        'Execution Failed',
        err.message || 'Failed to execute proposal. Please try again.',
        7000
      );
    },
    onSuccess: (data) => {
      addNotification(
        'success',
        'Proposal Executed',
        `Proposal has been executed. ${data.amount} ${data.asset} sent to ${data.recipient.substring(0, 12)}...`,
        7000
      );
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ['treasury', variables.treasuryId, 'proposals'] });
      queryClient.invalidateQueries({ queryKey: ['treasury', variables.treasuryId, 'balance'] });
    },
  });
}
