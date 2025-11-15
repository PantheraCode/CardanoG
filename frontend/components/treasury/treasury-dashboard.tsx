'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTreasuryBalance, usePendingProposals } from '@/hooks/use-treasury';
import { useRouter } from 'next/navigation';
import { Wallet, FileText, Users } from 'lucide-react';

interface TreasuryDashboardProps {
  treasuryId: string;
  treasury: {
    id: string;
    scriptAddress: string;
    signers: Array<{ address: string; role: string }>;
    threshold: number;
    spendingLimit?: string;
    timeWindow?: number;
  };
}

export function TreasuryDashboard({ treasuryId, treasury }: TreasuryDashboardProps) {
  const router = useRouter();
  const { data: balance, isLoading: balanceLoading } = useTreasuryBalance(treasuryId);
  const { data: proposalsData, isLoading: proposalsLoading } = usePendingProposals(treasuryId);

  const formatAddress = (address: string) => {
    if (address.length <= 20) return address;
    return `${address.slice(0, 10)}...${address.slice(-8)}`;
  };

  const formatAmount = (amount: string) => {
    const num = parseFloat(amount);
    return num.toFixed(6);
  };

  return (
    <div className="space-y-6">
      {/* Treasury Info */}
      <Card>
        <CardHeader>
          <CardTitle>Treasury Information</CardTitle>
          <CardDescription>Multi-signature wallet details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Script Address</p>
            <p className="font-mono text-sm break-all">{treasury.scriptAddress}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Approval Threshold</p>
              <p className="text-2xl font-bold">
                {treasury.threshold} of {treasury.signers.length}
              </p>
            </div>
            {treasury.spendingLimit && (
              <div>
                <p className="text-sm text-muted-foreground">Spending Limit</p>
                <p className="text-2xl font-bold">{formatAmount(treasury.spendingLimit)} ADA</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Balance Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Treasury Balance
            </CardTitle>
            <CardDescription>Available funds by asset</CardDescription>
          </div>
          <Button onClick={() => router.push(('/treasury/' + treasuryId + '/propose') as any)}>
            Create Proposal
          </Button>
        </CardHeader>
        <CardContent>
          {balanceLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading balance...</div>
          ) : balance ? (
            <div className="space-y-4">
              {/* ADA Balance */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">ADA</p>
                  <p className="text-2xl font-bold">{formatAmount(balance.ada)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Lovelace</p>
                  <p className="font-mono text-sm">{balance.lovelace}</p>
                </div>
              </div>

              {/* Other Assets */}
              {balance.balances.filter((b) => b.asset !== 'lovelace').length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Other Assets</p>
                  {balance.balances
                    .filter((b) => b.asset !== 'lovelace')
                    .map((asset, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{asset.name || 'Unknown Asset'}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {formatAddress(asset.asset)}
                          </p>
                        </div>
                        <p className="font-mono">{asset.quantity}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No balance data available</div>
          )}
        </CardContent>
      </Card>

      {/* Pending Proposals Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Pending Proposals
            </CardTitle>
            <CardDescription>Proposals awaiting approval</CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push(('/treasury/' + treasuryId + '/proposals') as any)}
          >
            View All
          </Button>
        </CardHeader>
        <CardContent>
          {proposalsLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading proposals...</div>
          ) : proposalsData && proposalsData.proposals.length > 0 ? (
            <div className="space-y-3">
              {proposalsData.proposals.slice(0, 5).map((proposal) => (
                <div
                  key={proposal.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => router.push(('/treasury/' + treasuryId + '/proposals') as any)}
                >
                  <div className="flex-1">
                    <p className="font-medium">
                      {formatAmount(proposal.amount)} {proposal.asset}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      To: {formatAddress(proposal.recipient)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {proposal.approvalCount}/{proposal.requiredApprovals}
                    </p>
                    <p className="text-xs text-muted-foreground">Approvals</p>
                  </div>
                </div>
              ))}
              {proposalsData.proposals.length > 5 && (
                <p className="text-sm text-center text-muted-foreground">
                  +{proposalsData.proposals.length - 5} more proposals
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No pending proposals</div>
          )}
        </CardContent>
      </Card>

      {/* Signers Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Signers
          </CardTitle>
          <CardDescription>Authorized signers and their roles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {treasury.signers.map((signer, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div>
                  <p className="font-mono text-sm">{formatAddress(signer.address)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      signer.role === 'ADMIN'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                        : signer.role === 'APPROVER'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                        : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    }`}
                  >
                    {signer.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
