import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PendingApprovalsList } from './pending-approvals-list';
import { usePendingProposals, useApproveProposal, useExecuteProposal } from '@/hooks/use-treasury';

// Mock dependencies
vi.mock('@/hooks/use-treasury');

describe('PendingApprovalsList', () => {
  const mockApprove = vi.fn();
  const mockExecute = vi.fn();
  const treasuryId = 'treasury123';

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useApproveProposal).mockReturnValue({
      mutateAsync: mockApprove,
      isPending: false,
      isError: false,
      error: null,
    } as any);

    vi.mocked(useExecuteProposal).mockReturnValue({
      mutateAsync: mockExecute,
      isPending: false,
      isError: false,
      error: null,
    } as any);
  });

  it('should show loading state while fetching proposals', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    expect(screen.getByText(/loading proposals/i)).toBeDefined();
  });

  it('should show empty state when no proposals exist', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: { proposals: [] },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    expect(screen.getByText(/no pending proposals/i)).toBeDefined();
    expect(screen.getByText(/all proposals have been processed/i)).toBeDefined();
  });

  it('should display list of pending proposals', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Payment for services',
            approvalCount: 1,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: false,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
          {
            id: 'prop2',
            recipient: 'addr_test1abc...',
            amount: '50.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Equipment purchase',
            approvalCount: 2,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: true,
            approvals: [],
            createdAt: '2024-01-14T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    expect(screen.getByText(/100.000000 ADA/)).toBeDefined();
    expect(screen.getByText(/50.000000 ADA/)).toBeDefined();
    expect(screen.getByText(/payment for services/i)).toBeDefined();
    expect(screen.getByText(/equipment purchase/i)).toBeDefined();
  });

  it('should display approval progress', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 2,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: false,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    expect(screen.getByText(/2\/3 approvals/i)).toBeDefined();
  });

  it('should show approve button when user has not approved', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 1,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: false,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    // Click to expand proposal
    const proposalCard = screen.getByText(/100.000000 ADA/);
    fireEvent.click(proposalCard);
    
    expect(screen.getByRole('button', { name: /approve/i })).toBeDefined();
  });

  it('should not show approve button when user has already approved', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 1,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: true,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    // Click to expand proposal
    const proposalCard = screen.getByText(/100.000000 ADA/);
    fireEvent.click(proposalCard);
    
    expect(screen.queryByRole('button', { name: /^approve$/i })).toBeNull();
    expect(screen.getByText(/you approved/i)).toBeDefined();
  });

  it('should show execute button when threshold is reached', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'APPROVED',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 3,
            requiredApprovals: 3,
            thresholdReached: true,
            userHasApproved: true,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    // Click to expand proposal
    const proposalCard = screen.getByText(/100.000000 ADA/);
    fireEvent.click(proposalCard);
    
    expect(screen.getByRole('button', { name: /execute transaction/i })).toBeDefined();
  });

  it('should call approve mutation when approve button is clicked', async () => {
    mockApprove.mockResolvedValue({});

    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 1,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: false,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    // Click to expand proposal
    const proposalCard = screen.getByText(/100.000000 ADA/);
    fireEvent.click(proposalCard);
    
    const approveButton = screen.getByRole('button', { name: /approve/i });
    fireEvent.click(approveButton);
    
    await waitFor(() => {
      expect(mockApprove).toHaveBeenCalledWith({
        proposalId: 'prop1',
        treasuryId: treasuryId,
      });
    });
  });

  it('should call execute mutation when execute button is clicked', async () => {
    mockExecute.mockResolvedValue({});

    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'APPROVED',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 3,
            requiredApprovals: 3,
            thresholdReached: true,
            userHasApproved: true,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    // Click to expand proposal
    const proposalCard = screen.getByText(/100.000000 ADA/);
    fireEvent.click(proposalCard);
    
    const executeButton = screen.getByRole('button', { name: /execute transaction/i });
    fireEvent.click(executeButton);
    
    await waitFor(() => {
      expect(mockExecute).toHaveBeenCalledWith({
        proposalId: 'prop1',
        treasuryId: treasuryId,
      });
    });
  });

  it('should display approval list when expanded', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 2,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: false,
            approvals: [
              {
                approver: 'addr_test1abc...',
                timestamp: '2024-01-15T10:00:00Z',
              },
              {
                approver: 'addr_test1def...',
                timestamp: '2024-01-15T11:00:00Z',
              },
            ],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    // Click to expand proposal
    const proposalCard = screen.getByText(/100.000000 ADA/);
    fireEvent.click(proposalCard);
    
    expect(screen.getByText(/approvals/i)).toBeDefined();
    expect(screen.getByText(/addr_test1abc/)).toBeDefined();
    expect(screen.getByText(/addr_test1def/)).toBeDefined();
  });

  it('should toggle proposal expansion on click', () => {
    vi.mocked(usePendingProposals).mockReturnValue({
      data: {
        proposals: [
          {
            id: 'prop1',
            recipient: 'addr_test1...',
            amount: '100.000000',
            asset: 'ADA',
            status: 'PENDING',
            proposer: 'addr_test1...',
            description: 'Test',
            approvalCount: 1,
            requiredApprovals: 3,
            thresholdReached: false,
            userHasApproved: false,
            approvals: [],
            createdAt: '2024-01-15T10:00:00Z',
          },
        ],
      },
      isLoading: false,
      error: null,
    } as any);

    render(<PendingApprovalsList treasuryId={treasuryId} />);
    
    const proposalCard = screen.getByText(/100.000000 ADA/);
    
    // Expand
    fireEvent.click(proposalCard);
    expect(screen.getByText(/proposer/i)).toBeDefined();
    
    // Collapse
    fireEvent.click(proposalCard);
    expect(screen.queryByText(/proposer/i)).toBeNull();
  });
});
