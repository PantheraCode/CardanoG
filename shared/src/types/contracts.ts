// Smart Contract Data Structures

/**
 * Cardano address type
 */
export type Address = string;

/**
 * POSIX timestamp in milliseconds
 */
export type POSIXTime = number;

/**
 * Policy ID for native tokens
 */
export type PolicyId = string;

/**
 * Asset identifier (policyId.assetName or "lovelace" for ADA)
 */
export type AssetId = string;

// ============================================================================
// Escrow Contract Types
// ============================================================================

export enum EscrowStatus {
  Pending = 'PENDING',
  Approved = 'APPROVED',
  Released = 'RELEASED',
  Cancelled = 'CANCELLED',
}

export interface EscrowDatum {
  payer: Address;
  payee: Address;
  amount: bigint;
  deadline: POSIXTime;
  approvers: Address[];
  requiredApprovals: number;
  currentApprovals: Address[];
  status: EscrowStatus;
}

export type EscrowRedeemer =
  | { type: 'Release' }
  | { type: 'Cancel' }
  | { type: 'Approve'; approver: Address };

// ============================================================================
// Payroll Contract Types
// ============================================================================

export enum PayrollStatus {
  Pending = 'PENDING',
  Distributed = 'DISTRIBUTED',
  Cancelled = 'CANCELLED',
}

export interface PayrollEntry {
  address: Address;
  amount: bigint;
}

export interface PayrollDatum {
  company: Address;
  employees: PayrollEntry[];
  payPeriod: string;
  totalAmount: bigint;
  tokenPolicy: PolicyId;
  status: PayrollStatus;
}

export type PayrollRedeemer = { type: 'Distribute' } | { type: 'Cancel' };

// ============================================================================
// Treasury Contract Types
// ============================================================================

export enum SignerRole {
  Admin = 'ADMIN',
  Approver = 'APPROVER',
  Proposer = 'PROPOSER',
}

export interface Signer {
  address: Address;
  role: SignerRole;
}

export enum ProposalStatus {
  Pending = 'PENDING',
  Approved = 'APPROVED',
  Executed = 'EXECUTED',
  Rejected = 'REJECTED',
}

export interface Proposal {
  id: string;
  proposer: Address;
  recipient: Address;
  amount: bigint;
  approvals: Address[];
  status: ProposalStatus;
  createdAt: POSIXTime;
}

export interface TreasuryDatum {
  signers: Signer[];
  threshold: number;
  spendingLimit: bigint | null;
  timeWindow: number | null; // In seconds
  spentInWindow: bigint;
  windowStart: POSIXTime;
  proposals: Proposal[];
}

export type TreasuryRedeemer =
  | { type: 'Propose'; recipient: Address; amount: bigint }
  | { type: 'Approve'; proposalId: string }
  | { type: 'Execute'; proposalId: string }
  | { type: 'AddSigner'; address: Address; role: SignerRole }
  | { type: 'RemoveSigner'; address: Address };
