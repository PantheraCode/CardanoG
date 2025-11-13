// API Request/Response Validation Schemas

import { z } from 'zod';
import { cardanoAddressSchema } from './address';
import { amountStringSchema } from './amount';

// ============================================================================
// Payment API Schemas
// ============================================================================

export const sendPaymentRequestSchema = z.object({
  recipient: cardanoAddressSchema,
  amount: amountStringSchema,
  asset: z.string().default('lovelace'),
  metadata: z.record(z.any()).optional(),
});

export const estimateFeeRequestSchema = z.object({
  recipient: cardanoAddressSchema,
  amount: amountStringSchema,
  asset: z.string().default('lovelace'),
});

export const transactionHistoryQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  status: z.enum(['PENDING', 'SUBMITTED', 'CONFIRMED', 'FAILED', 'CANCELLED']).optional(),
  type: z
    .enum(['PAYMENT', 'ESCROW_LOCK', 'ESCROW_RELEASE', 'PAYROLL', 'TREASURY'])
    .optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

// ============================================================================
// Escrow API Schemas
// ============================================================================

export const createEscrowRequestSchema = z.object({
  payee: cardanoAddressSchema,
  amount: amountStringSchema,
  asset: z.string().default('lovelace'),
  deadline: z.coerce.date(),
  approvers: z.array(cardanoAddressSchema).optional().default([]),
  requiredApprovals: z.number().int().nonnegative().default(0),
});

export const approveEscrowRequestSchema = z.object({
  signature: z.string().min(1, 'Signature is required'),
});

// ============================================================================
// Payroll API Schemas
// ============================================================================

export const payrollEntrySchema = z.object({
  address: cardanoAddressSchema,
  amount: amountStringSchema,
  name: z.string().optional(),
});

export const createPayrollBatchRequestSchema = z.object({
  payPeriod: z.string().min(1, 'Pay period is required'),
  employees: z.array(payrollEntrySchema).min(1, 'At least one employee is required'),
  asset: z.string().default('lovelace'),
});

export const scheduleRecurringPayrollRequestSchema = z.object({
  frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']),
  dayOfWeek: z.number().int().min(0).max(6).optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
  employees: z.array(payrollEntrySchema).min(1, 'At least one employee is required'),
  asset: z.string().default('lovelace'),
});

// ============================================================================
// Treasury API Schemas
// ============================================================================

export const signerSchema = z.object({
  address: cardanoAddressSchema,
  role: z.enum(['ADMIN', 'APPROVER', 'PROPOSER']),
});

export const createTreasuryRequestSchema = z.object({
  signers: z.array(signerSchema).min(1, 'At least one signer is required'),
  threshold: z.number().int().positive('Threshold must be positive'),
  spendingLimit: amountStringSchema.optional(),
  timeWindow: z.number().int().positive().optional(),
});

export const proposeTransactionRequestSchema = z.object({
  recipient: cardanoAddressSchema,
  amount: amountStringSchema,
  asset: z.string().default('lovelace'),
  description: z.string().optional(),
});

export const approveProposalRequestSchema = z.object({
  signature: z.string().min(1, 'Signature is required'),
});

// ============================================================================
// Webhook API Schemas
// ============================================================================

export const registerWebhookRequestSchema = z.object({
  url: z.string().url('Invalid webhook URL'),
  events: z
    .array(
      z.enum([
        'transaction.confirmed',
        'transaction.failed',
        'escrow.released',
        'escrow.cancelled',
        'payroll.completed',
        'treasury.proposal.created',
        'treasury.proposal.approved',
        'treasury.proposal.executed',
      ])
    )
    .min(1, 'At least one event type is required'),
});

// ============================================================================
// Authentication API Schemas
// ============================================================================

export const generateChallengeRequestSchema = z.object({
  walletAddress: cardanoAddressSchema,
});

export const verifySignatureRequestSchema = z.object({
  walletAddress: cardanoAddressSchema,
  signature: z.string().min(1, 'Signature is required'),
  challenge: z.string().min(1, 'Challenge is required'),
});

export const refreshTokenRequestSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// ============================================================================
// Type exports for TypeScript inference
// ============================================================================

export type SendPaymentRequest = z.infer<typeof sendPaymentRequestSchema>;
export type EstimateFeeRequest = z.infer<typeof estimateFeeRequestSchema>;
export type TransactionHistoryQuery = z.infer<typeof transactionHistoryQuerySchema>;
export type CreateEscrowRequest = z.infer<typeof createEscrowRequestSchema>;
export type ApproveEscrowRequest = z.infer<typeof approveEscrowRequestSchema>;
export type PayrollEntryInput = z.infer<typeof payrollEntrySchema>;
export type CreatePayrollBatchRequest = z.infer<typeof createPayrollBatchRequestSchema>;
export type ScheduleRecurringPayrollRequest = z.infer<
  typeof scheduleRecurringPayrollRequestSchema
>;
export type SignerInput = z.infer<typeof signerSchema>;
export type CreateTreasuryRequest = z.infer<typeof createTreasuryRequestSchema>;
export type ProposeTransactionRequest = z.infer<typeof proposeTransactionRequestSchema>;
export type ApproveProposalRequest = z.infer<typeof approveProposalRequestSchema>;
export type RegisterWebhookRequest = z.infer<typeof registerWebhookRequestSchema>;
export type GenerateChallengeRequest = z.infer<typeof generateChallengeRequestSchema>;
export type VerifySignatureRequest = z.infer<typeof verifySignatureRequestSchema>;
export type RefreshTokenRequest = z.infer<typeof refreshTokenRequestSchema>;
