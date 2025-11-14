# Wallet Connection Debugging Guide

## Changes Made

### Added Console Logging
I've added extensive console logging to help debug the wallet connection issue:

1. **Wallet Store (`frontend/stores/wallet-store.ts`)**:
   - Logs when `connect()` is called
   - Logs available wallets
   - Logs wallet enabling process
   - Logs when wallet state is set
   - Logs auto-reconnect attempts

2. **Dashboard Page (`frontend/app/dashboard/page.tsx`)**:
   - Logs when component mounts
   - Logs wallet state (isConnected, wallet, preferredWallet)
   - Logs when loading completes

3. **Payments Page (`frontend/app/payments/page.tsx`)**:
   - Same logging as dashboard

## How to Debug

### Step 1: Open Browser Console
1. Open your browser's Developer Tools (F12)
2. Go to the Console tab
3. Clear the console

### Step 2: Connect Wallet
1. Click "Connect Wallet" button
2. Select a wallet (e.g., Nami, Eternl)
3. Approve the connection in the wallet popup

### Step 3: Check Console Output
You should see logs like:
```
Connect called for wallet: nami
Available wallets: ['nami', 'eternl', ...]
Enabling wallet: nami
Wallet enabled successfully
Setting wallet state: { walletName: 'Nami', address: '...', balance: '10.000000' }
Wallet connected successfully!
```

### Step 4: Navigate to Dashboard
1. Click the "Dashboard" button in header
2. Check console for:
```
Dashboard mounted: { isConnected: true, wallet: true, preferredWallet: 'nami' }
Auto-reconnect called: { preferredWallet: 'nami', hasWallet: true, isConnecting: false }
Wallet already connected, skipping auto-reconnect
Dashboard loading complete: { isConnected: true, wallet: true, preferredWallet: 'nami' }
```

### Step 5: Refresh Page
1. Press F5 to refresh
2. Check console for:
```
Auto-reconnect called: { preferredWallet: 'nami', hasWallet: false, isConnecting: false }
Auto-reconnecting to wallet: nami
Connect called for wallet: nami
...
Dashboard mounted: { isConnected: true, wallet: true, preferredWallet: 'nami' }
```

## Common Issues

### Issue 1: "Wallet extension not found"
**Symptom**: Console shows `Wallet extension not found: nami`
**Cause**: Wallet extension is not installed or not loaded yet
**Solution**: 
- Make sure wallet extension is installed
- Try refreshing the page
- Check if wallet extension is enabled in browser

### Issue 2: "Wallet not enabled"
**Symptom**: Console shows `Wallet not enabled: nami`
**Cause**: User hasn't approved the connection or connection expired
**Solution**:
- Click "Connect Wallet" again
- Approve the connection in wallet popup

### Issue 3: Wallet connects but dashboard shows "Connect Your Wallet"
**Symptom**: Console shows wallet connected but UI shows connection prompt
**Cause**: State mismatch between store and component
**Check**:
- Look for `Dashboard mounted:` log - what are the values?
- Look for `Dashboard loading complete:` log - what are the values?
- Is `wallet: true` in both logs?

### Issue 4: Auto-reconnect fails
**Symptom**: After refresh, wallet doesn't reconnect
**Check**:
- Is `preferredWallet` set in localStorage? (Check Application > Local Storage > wallet-storage)
- Does console show `Auto-reconnect called:`?
- What error appears in console?

## Expected Flow

### First Connection
1. User clicks "Connect Wallet"
2. `connect()` is called
3. Wallet API is enabled
4. State is updated with wallet, address, balance
5. `isConnected` = true, `wallet` = object, `preferredWallet` = 'nami'
6. User navigates to dashboard
7. Dashboard sees `isConnected: true` and `wallet: object`
8. Dashboard content is shown

### After Page Refresh
1. Page loads
2. `WalletProvider` calls `autoReconnect()`
3. `autoReconnect()` sees `preferredWallet` but no `wallet` object
4. `autoReconnect()` calls `connect(preferredWallet)`
5. Wallet is re-enabled and state is restored
6. Dashboard sees `isConnected: true` and `wallet: object`
7. Dashboard content is shown

## What to Report

If the issue persists, please provide:
1. Full console output from connecting wallet
2. Full console output from navigating to dashboard
3. Full console output from refreshing page
4. Screenshot of localStorage (Application > Local Storage > wallet-storage)
5. Which wallet you're using (Nami, Eternl, etc.)
6. Browser and version

## Temporary Workaround

If dashboard/payments still don't work:
1. Open browser console
2. Run: `localStorage.clear()`
3. Refresh page
4. Connect wallet again
5. Navigate to dashboard
