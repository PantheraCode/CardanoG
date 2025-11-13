'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePendingProposals, useApproveProposal, useExecuteProposal } from '@/hooks/use-treasury';
import { CheckCircle, Play, Clock } from 'lucide-react';
import type { Proposal } from '@/hooks/use-treasury';

interface PendingApprovalsListProps {
  treasuryId: string;
}

export function PendingApprovalsList({ treasuryId }: PendingApprovalsListProps) {
  const { data: proposalsData, isLoading } = usePendingProposals(treasuryId);
  const approveProposal = useApproveProposal();
  const executeProposal = useExecuteProposal();
  const [expandedProposal, setExpandedProposal] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  const formatAddress = (addr: string) => {
    if (addr.length <= 20) return addr;
    return `${addr.slice(0, 10)}...${addr.slice(-8)}`;
  };

  const formatAmount = (amount: string) => {
    const num = parseFloat(amount);
    return num.toFixed(6);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const handleApprove = async (proposalId: string) => {
    setError('');
    try {
      await approveProposal.mutateAsync({ proposalId, treasuryId });
    } catch (err: any) {
      setError(err.message || 'Failed to approve proposal');
    }
  };

  const handleExecute = async (proposalId: string) => {
    setError('');
    try {
      await executeProposal.mutateAsync({ proposalId, treasuryId });
    } catch (err: any) {
      setError(err.message || 'Failed to execute proposal');
    }
  };

  const toggleExpand = (proposalId: string) => {
    setExpandedProposal(expandedProposal === proposalId ? null : proposalId);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">Loading proposals...</div>
        </CardContent>
      </Card>
    );
  }

  if (!proposalsData || proposalsData.proposals.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>No pending proposals at this time</CardDescription>
        </CardHeader>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>All proposals have been processed</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
          {error}
        </div>
      )}

      {proposalsData.proposals.map((proposal: Proposal) => (
        <Card key={proposal.id} className="overflow-hidden">
          <CardHeader className="cursor-pointer" onClick={() => toggleExpand(proposal.id)}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">
                  {formatAmount(proposal.amount)} {proposal.asset}
                </CardTitle>
                <CardDescription className="mt-1">
                  To: {formatAddress(proposal.recipient)}
                </CardDescription>
                {proposal.description && (
                  <p className="text-sm mt-2">{proposal.description}</p>
                )}
              </div>
              <div className="text-right ml-4">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      proposal.thresholdReached
                        ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                        : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                    }`}
                  >
                    {proposal.status}
                  </span>
                </div>
                <p className="text-sm font-medium">
                  {proposal.approvalCount}/{proposal.requiredApprovals} Approvals
                </p>
                {proposal.userHasApproved && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    ✓ You approved
                  </p>
                )}
              </div>
            </div>
          </CardHeader>

          {expandedProposal === proposal.id && (
            <CardContent className="border-t pt-4">
              {/* Proposal Details */}
              <div className="space-y-4 mb-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Proposer</p>
                    <p className="font-mono">{formatAddress(proposal.proposer)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Created</p>
                    <p>{formatDate(proposal.createdAt)}</p>
                  </div>
                </div>

                {/* Approvals List */}
                {proposal.approvals.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Approvals</p>
                    <div className="space-y-2">
                      {proposal.approvals.map((approval, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded"
                        >
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="font-mono flex-1">
                            {formatAddress(approval.approver)}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            {formatDate(approval.timestamp)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {!proposal.userHasApproved && proposal.status === 'PENDING' && (
                  <Button
                    onClick={() => handleApprove(proposal.id)}
                    disabled={approveProposal.isPending}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {approveProposal.isPending ? 'Approving...' : 'Approve'}
                  </Button>
                )}

                {proposal.thresholdReached && proposal.status === 'APPROVED' && (
                  <Button
                    onClick={() => handleExecute(proposal.id)}
                    disabled={executeProposal.isPending}
                    className="flex-1"
                    variant="default"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {executeProposal.isPending ? 'Executing...' : 'Execute Transaction'}
                  </Button>
                )}

                {proposal.status === 'EXECUTED' && proposal.txHash && (
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      window.open(
                        `https://preview.cardanoscan.io/transaction/${proposal.txHash}`,
                        '_blank'
                      )
                    }
                  >
                    View on Explorer
                  </Button>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
