import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PaymentSendForm } from '@/components/payments/payment-send-form';
import { useWalletStore } from '@/stores/wallet-store';
import { useAuthStore } from '@/stores/auth-store';
import { useEstimateFee, useSendPayment, useBalance } from '@/hooks/use-payment';

// Mock dependencies
vi.mock('@/stores/wallet-store');
vi.mock('@/stores/auth-store');
vi.mock('@/hooks/use-payment');
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
  }),
}));

describe('Payment Submission Flow Integration', () => {
  const mockMutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup authenticated and connected state
    vi.mocked(useWalletStore).mockReturnValue({
      isConnected: true,
      wallet: { name: 'Nami', icon: '🦎', api: {} as any },
      address: 'addr_test1...',
      balance: null,
      isConnecting: false,
      connect: vi.fn(),
      disconnect: vi.fn(),
      preferredWallet: 'nami',
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    vi.mocked(useAuthStore).mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', walletAddress: 'addr_test1...', role: 'USER' },
      token: 'token',
      refreshToken: 'refresh',
      isAuthenticating: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshAccessToken: vi.fn(),
      setUser: vi.fn(),
      setToken: vi.fn(),
    });

    vi.mocked(useBalance).mockReturnValue({
      data: {
        ada: '100.000000',
        assets: [
          { asset: 'USDC', name: 'USD Coin', quantity: '500.000000' },
        ],
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    vi.mocked(useEstimateFee).mockReturnValue({
      data: null,
      isLoading: false,
      error: null,
    } as any);

    vi.mocked(useSendPayment).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false,
      isError: false,
      error: null,
    } as any);
  });

  it('should complete full payment submission flow', async () => {
    mockMutateAsync.mockResolvedValue({ transactionId: 'tx123' });

    // Mock fee estimation
    vi.mocked(useEstimateFee).mockReturnValue({
      data: {
        fee: {
          ada: '0.170000',
          lovelace: '170000',
        },
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PaymentSendForm />);

    // Step 1: Verify form is rendered
    expect(screen.getByLabelText(/recipient address/i)).toBeDefined();
    expect(screen.getByLabelText(/amount/i)).toBeDefined();

    // Step 2: Enter recipient address
    const recipientInput = screen.getByLabelText(/recipient address/i);
    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });

    // Step 3: Verify address validation
    await waitFor(() => {
      expect(screen.getByText(/valid cardano address/i)).toBeDefined();
    });

    // Step 4: Enter amount
    const amountInput = screen.getByLabelText(/amount/i);
    fireEvent.change(amountInput, { target: { value: '10' } });

    // Step 5: Verify fee estimate is displayed
    await waitFor(() => {
      expect(screen.getByText(/estimated transaction fee/i)).toBeDefined();
      expect(screen.getByText(/0.170000/)).toBeDefined();
    });

    // Step 6: Verify balance is displayed
    expect(screen.getByText(/available balance/i)).toBeDefined();
    expect(screen.getByText(/100.000000/)).toBeDefined();

    // Step 7: Submit form
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);

    // Step 8: Verify mutation was called with correct data
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        recipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
        amount: '10',
        asset: 'ADA',
        metadata: undefined,
      });
    });
  });

  it('should validate form before submission', async () => {
    render(<PaymentSendForm />);

    // Try to submit empty form
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    
    // Button should be disabled
    expect(submitButton).toHaveProperty('disabled', true);

    // Enter invalid address
    const recipientInput = screen.getByLabelText(/recipient address/i);
    fireEvent.change(recipientInput, { target: { value: 'invalid' } });

    // Enter amount
    const amountInput = screen.getByLabelText(/amount/i);
    fireEvent.change(amountInput, { target: { value: '10' } });

    // Button should still be disabled due to invalid address
    await waitFor(() => {
      expect(submitButton).toHaveProperty('disabled', true);
    });

    // Fix address
    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });

    // Now button should be enabled
    await waitFor(() => {
      expect(submitButton).toHaveProperty('disabled', false);
    });
  });

  it('should check balance before submission', async () => {
    // Set low balance
    vi.mocked(useBalance).mockReturnValue({
      data: {
        ada: '1.000000',
        assets: [],
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    vi.mocked(useEstimateFee).mockReturnValue({
      data: {
        fee: {
          ada: '0.170000',
          lovelace: '170000',
        },
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PaymentSendForm />);

    // Enter valid data but amount exceeds balance
    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);

    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });
    fireEvent.change(amountInput, { target: { value: '10' } });

    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);

    // Should show insufficient balance error
    await waitFor(() => {
      expect(screen.getByText(/insufficient balance/i)).toBeDefined();
    });

    // Mutation should not be called
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('should handle submission errors gracefully', async () => {
    mockMutateAsync.mockRejectedValue(new Error('Transaction failed'));

    vi.mocked(useEstimateFee).mockReturnValue({
      data: {
        fee: {
          ada: '0.170000',
          lovelace: '170000',
        },
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PaymentSendForm />);

    // Fill form
    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);

    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });
    fireEvent.change(amountInput, { target: { value: '5' } });

    // Submit
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);

    // Should display error
    await waitFor(() => {
      expect(screen.getByText(/transaction failed/i)).toBeDefined();
    });

    // Form should still be usable
    expect(recipientInput).toBeDefined();
    expect(amountInput).toBeDefined();
  });

  it('should support different asset types', async () => {
    mockMutateAsync.mockResolvedValue({ transactionId: 'tx123' });

    vi.mocked(useEstimateFee).mockReturnValue({
      data: {
        fee: {
          ada: '0.170000',
          lovelace: '170000',
        },
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PaymentSendForm />);

    // Fill form with USDC
    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);
    const assetSelect = screen.getByLabelText(/asset/i);

    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });
    fireEvent.change(amountInput, { target: { value: '50' } });
    fireEvent.change(assetSelect, { target: { value: 'USDC' } });

    // Submit
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);

    // Verify USDC was sent
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          asset: 'USDC',
          amount: '50',
        })
      );
    });
  });

  it('should support optional metadata', async () => {
    mockMutateAsync.mockResolvedValue({ transactionId: 'tx123' });

    vi.mocked(useEstimateFee).mockReturnValue({
      data: {
        fee: {
          ada: '0.170000',
          lovelace: '170000',
        },
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PaymentSendForm />);

    // Fill form with metadata
    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);
    const metadataInput = screen.getByLabelText(/metadata/i);

    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });
    fireEvent.change(amountInput, { target: { value: '10' } });
    fireEvent.change(metadataInput, {
      target: { value: '{"note": "Payment for services"}' },
    });

    // Submit
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);

    // Verify metadata was included
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          metadata: { note: 'Payment for services' },
        })
      );
    });
  });

  it('should validate metadata JSON format', async () => {
    render(<PaymentSendForm />);

    const metadataInput = screen.getByLabelText(/metadata/i);

    // Enter invalid JSON
    fireEvent.change(metadataInput, {
      target: { value: '{invalid json}' },
    });

    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);

    fireEvent.change(recipientInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });
    fireEvent.change(amountInput, { target: { value: '10' } });

    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);

    // Should show JSON error
    await waitFor(() => {
      expect(screen.getByText(/invalid json format/i)).toBeDefined();
    });

    // Mutation should not be called
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });
});
