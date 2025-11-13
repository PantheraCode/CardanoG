import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PayrollCreationForm } from '@/components/payroll/payroll-creation-form';
import { useCreatePayrollBatch } from '@/hooks/use-payroll';

// Mock dependencies
vi.mock('@/hooks/use-payroll');
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
  }),
}));

describe('Payroll Creation Flow Integration', () => {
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

  it('should complete full payroll creation flow with single employee', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'batch123' });

    render(<PayrollCreationForm />);

    // Step 1: Verify form is rendered
    expect(screen.getByLabelText(/pay period/i)).toBeDefined();
    expect(screen.getByLabelText(/asset/i)).toBeDefined();

    // Step 2: Enter pay period
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });

    // Step 3: Enter employee details
    const addressInput = screen.getByLabelText(/wallet address/i);
    const amountInput = screen.getByLabelText(/^amount$/i);

    fireEvent.change(addressInput, {
      target: { value: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp' },
    });
    fireEvent.change(amountInput, { target: { value: '1000000' } });

    // Step 4: Verify summary is updated
    expect(screen.getByText('1')).toBeDefined(); // Total Employees
    expect(screen.getByText(/₳1.00/)).toBeDefined(); // Total Amount

    // Step 5: Submit form
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);

    // Step 6: Verify mutation was called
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

  it('should handle multiple employees', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'batch123' });

    render(<PayrollCreationForm />);

    // Add pay period
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });

    // Add first employee
    let addressInputs = screen.getAllByLabelText(/wallet address/i);
    let amountInputs = screen.getAllByLabelText(/^amount$/i);

    fireEvent.change(addressInputs[0], { target: { value: 'addr_test1_employee1' } });
    fireEvent.change(amountInputs[0], { target: { value: '1000000' } });

    // Add second employee
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);

    addressInputs = screen.getAllByLabelText(/wallet address/i);
    amountInputs = screen.getAllByLabelText(/^amount$/i);

    fireEvent.change(addressInputs[1], { target: { value: 'addr_test1_employee2' } });
    fireEvent.change(amountInputs[1], { target: { value: '1500000' } });

    // Add third employee
    fireEvent.click(addButton);

    addressInputs = screen.getAllByLabelText(/wallet address/i);
    amountInputs = screen.getAllByLabelText(/^amount$/i);

    fireEvent.change(addressInputs[2], { target: { value: 'addr_test1_employee3' } });
    fireEvent.change(amountInputs[2], { target: { value: '2000000' } });

    // Verify summary
    expect(screen.getByText('3')).toBeDefined(); // Total Employees
    expect(screen.getByText(/₳4.50/)).toBeDefined(); // Total Amount (1 + 1.5 + 2)

    // Submit
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          employees: expect.arrayContaining([
            expect.objectContaining({ address: 'addr_test1_employee1', amount: '1000000' }),
            expect.objectContaining({ address: 'addr_test1_employee2', amount: '1500000' }),
            expect.objectContaining({ address: 'addr_test1_employee3', amount: '2000000' }),
          ]),
        })
      );
    });
  });

  it('should allow removing employees', async () => {
    render(<PayrollCreationForm />);

    // Add two employees
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);

    let addressInputs = screen.getAllByLabelText(/wallet address/i);
    expect(addressInputs.length).toBe(2);

    // Remove second employee
    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    fireEvent.click(removeButtons[1]);

    // Should have only one employee now
    addressInputs = screen.getAllByLabelText(/wallet address/i);
    expect(addressInputs.length).toBe(1);
  });

  it('should not allow removing the last employee', () => {
    render(<PayrollCreationForm />);

    const removeButton = screen.getByRole('button', { name: /remove/i });
    expect(removeButton).toHaveProperty('disabled', true);
  });

  it('should validate required fields', async () => {
    render(<PayrollCreationForm />);

    // Try to submit without filling fields
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);

    // Should show validation errors
    await waitFor(() => {
      expect(screen.getByText(/pay period is required/i)).toBeDefined();
      expect(screen.getByText(/address is required/i)).toBeDefined();
      expect(screen.getByText(/valid amount is required/i)).toBeDefined();
    });

    // Mutation should not be called
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('should support different asset types', async () => {
    mockMutateAsync.mockResolvedValue({ id: 'batch123' });

    render(<PayrollCreationForm />);

    // Fill form with USDC
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    const assetSelect = screen.getByLabelText(/asset/i);
    const addressInput = screen.getByLabelText(/wallet address/i);
    const amountInput = screen.getByLabelText(/^amount$/i);

    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });
    fireEvent.change(assetSelect, { target: { value: 'USDC' } });
    fireEvent.change(addressInput, { target: { value: 'addr_test1...' } });
    fireEvent.change(amountInput, { target: { value: '100' } });

    // Verify total display changes
    expect(screen.getByText(/100.00 USDC/)).toBeDefined();

    // Submit
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          asset: 'USDC',
        })
      );
    });
  });

  it('should support optional employee names', async () => {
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

  it('should calculate total correctly with multiple employees', () => {
    render(<PayrollCreationForm />);

    // Add employees
    const addButton = screen.getByRole('button', { name: /add employee/i });
    fireEvent.click(addButton);
    fireEvent.click(addButton);

    const amountInputs = screen.getAllByLabelText(/^amount$/i);
    fireEvent.change(amountInputs[0], { target: { value: '1000000' } }); // 1 ADA
    fireEvent.change(amountInputs[1], { target: { value: '2500000' } }); // 2.5 ADA
    fireEvent.change(amountInputs[2], { target: { value: '1500000' } }); // 1.5 ADA

    // Total should be 5 ADA
    expect(screen.getByText(/₳5.00/)).toBeDefined();
  });

  it('should handle submission errors gracefully', async () => {
    mockMutateAsync.mockRejectedValue(new Error('Failed to create batch'));

    render(<PayrollCreationForm />);

    // Fill form
    const payPeriodInput = screen.getByLabelText(/pay period/i);
    const addressInput = screen.getByLabelText(/wallet address/i);
    const amountInput = screen.getByLabelText(/^amount$/i);

    fireEvent.change(payPeriodInput, { target: { value: '2024-01' } });
    fireEvent.change(addressInput, { target: { value: 'addr_test1...' } });
    fireEvent.change(amountInput, { target: { value: '1000000' } });

    // Submit
    const submitButton = screen.getByRole('button', { name: /create payroll batch/i });
    fireEvent.click(submitButton);

    // Should display error
    await waitFor(() => {
      expect(screen.getByText(/failed to create batch/i)).toBeDefined();
    });

    // Form should still be usable
    expect(payPeriodInput).toBeDefined();
    expect(addressInput).toBeDefined();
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

  it('should display CSV format help', () => {
    render(<PayrollCreationForm />);

    expect(screen.getByText(/csv format/i)).toBeDefined();
    expect(screen.getByText(/address,amount,name/i)).toBeDefined();
  });
});
