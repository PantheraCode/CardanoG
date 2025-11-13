import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PaymentSendForm } from './payment-send-form';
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

describe('PaymentSendForm', () => {
  const mockMutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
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

  it('should render payment form when wallet is connected and authenticated', () => {
    render(<PaymentSendForm />);
    
    expect(screen.getByLabelText(/recipient address/i)).toBeDefined();
    expect(screen.getByLabelText(/amount/i)).toBeDefined();
    expect(screen.getByLabelText(/asset/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /send payment/i })).toBeDefined();
  });

  it('should show message when wallet is not connected', () => {
    vi.mocked(useWalletStore).mockReturnValue({
      isConnected: false,
      wallet: null,
      address: null,
      balance: null,
      isConnecting: false,
      connect: vi.fn(),
      disconnect: vi.fn(),
      preferredWallet: null,
      refreshBalance: vi.fn(),
      autoReconnect: vi.fn(),
    });

    render(<PaymentSendForm />);
    
    expect(screen.getByText(/please connect your wallet/i)).toBeDefined();
  });

  it('should validate recipient address format', async () => {
    render(<PaymentSendForm />);
    
    const recipientInput = screen.getByLabelText(/recipient address/i);
    
    // Enter invalid address
    fireEvent.change(recipientInput, { target: { value: 'invalid_address' } });
    
    await waitFor(() => {
      expect(screen.getByText(/invalid cardano address format/i)).toBeDefined();
    });
  });

  it('should show validation checkmark for valid address', async () => {
    render(<PaymentSendForm />);
    
    const recipientInput = screen.getByLabelText(/recipient address/i);
    
    // Enter valid address
    fireEvent.change(recipientInput, { 
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' } 
    });
    
    await waitFor(() => {
      expect(screen.getByText(/valid cardano address/i)).toBeDefined();
    });
  });

  it('should validate amount is greater than zero', async () => {
    render(<PaymentSendForm />);
    
    const amountInput = screen.getByLabelText(/amount/i);
    
    // Enter zero amount
    fireEvent.change(amountInput, { target: { value: '0' } });
    
    await waitFor(() => {
      expect(screen.getByText(/amount must be greater than 0/i)).toBeDefined();
    });
  });

  it('should display available balance', () => {
    render(<PaymentSendForm />);
    
    expect(screen.getByText(/available balance/i)).toBeDefined();
    expect(screen.getByText(/100.000000/)).toBeDefined();
    expect(screen.getByText(/USD Coin/)).toBeDefined();
  });

  it('should display fee estimate when valid payment details are entered', async () => {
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
    
    await waitFor(() => {
      expect(screen.getByText(/estimated transaction fee/i)).toBeDefined();
      expect(screen.getByText(/0.170000/)).toBeDefined();
    });
  });

  it('should check balance before submission', async () => {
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
    
    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);
    
    fireEvent.change(recipientInput, { 
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' } 
    });
    fireEvent.change(amountInput, { target: { value: '10' } });
    
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/insufficient balance/i)).toBeDefined();
    });
  });

  it('should call sendPayment mutation on valid form submission', async () => {
    mockMutateAsync.mockResolvedValue({ transactionId: 'tx123' });

    render(<PaymentSendForm />);
    
    const recipientInput = screen.getByLabelText(/recipient address/i);
    const amountInput = screen.getByLabelText(/amount/i);
    
    fireEvent.change(recipientInput, { 
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' } 
    });
    fireEvent.change(amountInput, { target: { value: '5' } });
    
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        recipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
        amount: '5',
        asset: 'ADA',
        metadata: undefined,
      });
    });
  });

  it('should disable submit button when form is invalid', () => {
    render(<PaymentSendForm />);
    
    const submitButton = screen.getByRole('button', { name: /send payment/i });
    expect(submitButton).toHaveProperty('disabled', true);
  });

  it('should show loading state during submission', () => {
    vi.mocked(useSendPayment).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: true,
      isError: false,
      error: null,
    } as any);

    render(<PaymentSendForm />);
    
    expect(screen.getByRole('button', { name: /sending/i })).toBeDefined();
  });

  it('should allow asset selection', () => {
    render(<PaymentSendForm />);
    
    const assetSelect = screen.getByLabelText(/asset/i);
    expect(assetSelect).toBeDefined();
    
    // Check that options are available
    const options = assetSelect.querySelectorAll('option');
    expect(options.length).toBeGreaterThan(1);
  });
});
