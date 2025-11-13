import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PayrollCreationForm } from './payroll-creation-form';
import { useCreatePayrollBatch } from '@/hooks/use-payroll';

// Mock dependencies
vi.mock('@/hooks/use-payroll');
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
  }),
}));

describe('PayrollCreationForm', () => {
  const mockMutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCreatePayrollBatch).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false,
      isError: false,
      error: null,
    } as any);
  });

  it('should render payroll creation form', () => {
    render(<PayrollCreationForm />);
    
    expect(screen.getByLabelText(/pay period/i)).toBeDefined();
    expect(screen.getByLabelText(/asset/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /add employee/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /import csv/i })).toBeDefined();
  });

  it('should start with one empty employee row', () => {
    render(<PayrollCreationForm />);
    
    const addressInputs = screen.getAllByLabelText(/wallet address/i);
    expect(addressInputs.length).toBe(1);
  });

  it('should add new employee row when add button is clicked', () => {
    render(<PayrollCreationForm />);
    
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);
    
    const addressInputs = screen.getAllByLabelText(/wallet address/i);
    expect(addressInputs.length).toBe(2);
  });

  it('should remove employee row when remove button is clicked', () => {
    render(<PayrollCreationForm />);
    
    // Add a second employee
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);
    
    // Remove the second employee
    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    fireEvent.click(removeButtons[1]);
    
    const addressInputs = screen.getAllByLabelText(/wallet address/i);
    expect(addressInputs.length).toBe(1);
  });

  it('should not allow removing the last employee row', () => {
    render(<PayrollCreationForm />);
    
    const removeButton = screen.getByRole('button', { name: /remove/i });
    expect(removeButton).toHaveProperty('disabled', true);
  });

  it('should calculate total amount correctly', () => {
    render(<PayrollCreationForm />);
    
    // Add employees with amounts
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);
    
    const amountInputs = screen.getAllByLabelText(/^amount$/i);
    fireEvent.change(amountInputs[0], { target: { value: '1000000' } });
    fireEvent.change(amountInputs[1], { target: { value: '2000000' } });
    
    // Check total (3000000 lovelace = 3 ADA)
    expect(screen.getByText(/₳3.00/)).toBeDefined();
  });

  it('should update employee count in summary', () => {
    render(<PayrollCreationForm />);
    
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);
    fireEvent.click(addButton);
    
    expect(screen.getByText('3')).toBeDefined(); // Total Employees: 3
  });

  it('should validate required fields on submission', async () => {
    render(<PayrollCreationForm />);
    
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/pay period is required/i)).toBeDefined();
      expect(screen.getByText(/address is required/i)).toBeDefined();
      expect(screen.getByText(/valid amount is required/i)).toBeDefined();
    });
  });

  it('should validate amount is greater than zero', async () => {
    render(<PayrollCreationForm />);
    
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    const addressInput = screen.getByLabelText(/wallet address/i);
    const amountInput = screen.getByLabelText(/^amount$/i);
    
    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });
    fireEvent.change(addressInput, { target: { value: 'addr_test1...' } });
    fireEvent.change(amountInput, { target: { value: '0' } });
    
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/valid amount is required/i)).toBeDefined();
    });
  });

  it('should call createBatch mutation on valid submission', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'batch123' });

    render(<PayrollCreationForm />);
    
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    const addressInput = screen.getByLabelText(/wallet address/i);
    const amountInput = screen.getByLabelText(/^amount$/i);
    
    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });
    fireEvent.change(addressInput, { target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' } });
    fireEvent.change(amountInput, { target: { value: '1000000' } });
    
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        payPeriod: '2024-01',
        employees: expect.arrayContaining([
          expect.objectContaining({
            address: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
            amount: '1000000',
          }),
        ]),
        asset: 'lovelace',
      });
    });
  });

  it('should show loading state during submission', () => {
    vi.mocked(useCreatePayrollBatch).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: true,
      isError: false,
      error: null,
    } as any);

    render(<PayrollCreationForm />);
    
    expect(screen.getByRole('button', { name: /creating/i })).toBeDefined();
  });

  it('should display CSV format help text', () => {
    render(<PayrollCreationForm />);
    
    expect(screen.getByText(/csv format/i)).toBeDefined();
    expect(screen.getByText(/address,amount,name/i)).toBeDefined();
  });

  it('should allow asset selection', () => {
    render(<PayrollCreationForm />);
    
    const assetSelect = screen.getByLabelText(/asset/i);
    fireEvent.change(assetSelect, { target: { value: 'USDC' } });
    
    expect(assetSelect).toHaveProperty('value', 'USDC');
  });

  it('should update total display when asset changes', () => {
    render(<PayrollCreationForm />);
    
    const amountInput = screen.getByLabelText(/^amount$/i);
    fireEvent.change(amountInput, { target: { value: '100' } });
    
    const assetSelect = screen.getByLabelText(/asset/i);
    fireEvent.change(assetSelect, { target: { value: 'USDC' } });
    
    expect(screen.getByText(/100.00 USDC/)).toBeDefined();
  });

  it('should allow optional name field', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'batch123' });

    render(<PayrollCreationForm />);
    
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    const addressInput = screen.getByLabelText(/wallet address/i);
    const amountInput = screen.getByLabelText(/^amount$/i);
    const nameInput = screen.getByLabelText(/name \(optional\)/i);
    
    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });
    fireEvent.change(addressInput, { target: { value: 'addr_test1...' } });
    fireEvent.change(amountInput, { target: { value: '1000000' } });
    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          employees: expect.arrayContaining([
            expect.objectContaining({
              name: 'John Doe',
            }),
          ]),
        })
      );
    });
  });
});
