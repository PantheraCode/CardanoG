'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { apiClient } from '@/lib/api-client';

export type ProposalStatus = 'PENDING' | 'APPROVED' | 'EXECUTED' | 'REJECTED' | 'EXPIRED';

export interface Approval {
  id: string;
  approver: string;
  status: 'APPROVED' | 'REJECTED';
  timestamp: string;
}

export interface Proposal {
  id: string;
  treasuryId: string;
  proposer: string;
  recipient: string;
  amount: string;
  asset: string;
  status: ProposalStatus;
  description?: string;
  txHash?: string;
  approvals: Approval[];
  createdAt: string;
  updatedAt: string;
}

interface PendingApprovalsResponse {
  proposals: Proposal[];
  total: number;
}

export function usePendingApprovals() {
  const { token, isAuthenticated } = useAuthStore();

  return useQuery<PendingApprovalsResponse>({
    queryKey: ['pending-approvals'],
    queryFn: async () => {
      if (!token) {
        throw new Error('Not authenticated');
      }
      // This endpoint would need to be implemented to return all pending proposals
      // across all treasuries where the user is a signer
      return apiClient.get<PendingApprovalsResponse>('/api/treasury/pending-approvals', token);
    },
    enabled: isAuthenticated && !!token,
    staleTime: 15000, // Consider data stale after 15 seconds
  });
}
