'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePendingApprovals } from '@/hooks/use-pending-approvals';
import { useAuthStore } from '@/stores/auth-store';

function truncateAddress(address: string): string {
  if (address.length <= 16) return address;
  return `${address.slice(0, 8)}...${address.slice(-8)}`;
}

export function PendingApprovalsCard() {
  const { isAuthenticated } = useAuthStore();
  const { data, isLoading, error } = usePendingApprovals();

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pending Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Sign in to view pending approvals</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pending Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // If the endpoint doesn't exist yet, show a placeholder
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pending Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No pending approvals</p>
            <Link href="/treasury">
              <Button variant="link" size="sm" className="mt-2">
                Manage Treasury
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const proposals = data?.proposals || [];
  const total = data?.total || 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">
          Pending Approvals
          {total > 0 && (
            <span className="ml-2 inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-foreground bg-red-500 rounded-full">
              {total}
            </span>
          )}
        </CardTitle>
        <Link href="/treasury">
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {proposals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No pending approvals</p>
            <Link href="/treasury">
              <Button variant="link" size="sm" className="mt-2">
                Manage Treasury
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.slice(0, 3).map((proposal) => (
              <Link
                key={proposal.id}
                href={`/treasury?proposal=${proposal.id}`}
                className="block p-3 rounded-lg border hover:bg-accent transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-1">Treasury Proposal</p>
                    <p className="text-xs text-muted-foreground truncate">
                      To: {truncateAddress(proposal.recipient)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {proposal.approvals.length} approval(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {parseFloat(proposal.amount).toFixed(2)} {proposal.asset}
                    </p>
                    <Button variant="outline" size="sm" className="mt-1">
                      Review
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
            {proposals.length > 3 && (
              <div className="text-center pt-2">
                <Link href="/treasury">
                  <Button variant="link" size="sm">
                    View {proposals.length - 3} more
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
