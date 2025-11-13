'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBalance } from '@/hooks/use-balance';
import { useWalletStore } from '@/stores/wallet-store';

export function BalanceCard() {
  const { isConnected } = useWalletStore();
  const { data: balance, isLoading, error } = useBalance();

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Connect your wallet to view balance</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">Failed to load balance</p>
        </CardContent>
      </Card>
    );
  }

  const adaBalance = balance?.balances.ada || '0';
  const usdValue = balance?.usdEquivalent?.ada || '0';
  const stablecoins = balance?.balances.assets?.filter(
    (asset) =>
      asset.symbol?.toUpperCase().includes('USDC') ||
      asset.symbol?.toUpperCase().includes('DJED') ||
      asset.symbol?.toUpperCase().includes('IUSD')
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Balance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* ADA Balance */}
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{parseFloat(adaBalance).toFixed(2)}</span>
              <span className="text-muted-foreground">ADA</span>
            </div>
            {usdValue !== '0' && (
              <p className="text-sm text-muted-foreground mt-1">
                ≈ ${parseFloat(usdValue).toFixed(2)} USD
              </p>
            )}
          </div>

          {/* Stablecoins */}
          {stablecoins && stablecoins.length > 0 && (
            <div className="pt-4 border-t">
              <p className="text-sm font-medium mb-2">Stablecoins</p>
              <div className="space-y-2">
                {stablecoins.map((asset, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {asset.symbol || asset.name || 'Unknown'}
                    </span>
                    <span className="font-medium">
                      {parseFloat(asset.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Refresh indicator */}
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground">Auto-refreshes every 30 seconds</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
