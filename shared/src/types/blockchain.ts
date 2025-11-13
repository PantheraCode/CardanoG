// Blockchain and Transaction Types

import { Address, AssetId } from './contracts';

/**
 * Transaction status in the system
 */
export enum TransactionStatus {
  Pending = 'PENDING',
  Submitted = 'SUBMITTED',
  Confirmed = 'CONFIRMED',
  Failed = 'FAILED',
  Cancelled = 'CANCELLED',
}

/**
 * Transaction type
 */
export enum TransactionType {
  Payment = 'PAYMENT',
  EscrowLock = 'ESCROW_LOCK',
  EscrowRelease = 'ESCROW_RELEASE',
  Payroll = 'PAYROLL',
  Treasury = 'TREASURY',
}

/**
 * Transaction record
 */
export interface Transaction {
  id: string;
  txHash: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: bigint;
  asset: AssetId;
  from: Address;
  to: Address;
  metadata?: Record<string, unknown>;
  blockHeight?: number;
  blockTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Asset balance
 */
export interface AssetBalance {
  asset: AssetId;
  quantity: bigint;
  decimals: number;
}

/**
 * Wallet balance with multiple assets
 */
export interface Balance {
  lovelace: bigint;
  assets: AssetBalance[];
}

/**
 * UTXO (Unspent Transaction Output)
 */
export interface UTxO {
  txHash: string;
  outputIndex: number;
  address: Address;
  assets: AssetBalance[];
  datum?: string;
  datumHash?: string;
  scriptRef?: string;
}

/**
 * Transaction input
 */
export interface TxInput {
  txHash: string;
  outputIndex: number;
}

/**
 * Transaction output
 */
export interface TxOutput {
  address: Address;
  amount: bigint;
  assets?: AssetBalance[];
  datum?: string;
  datumHash?: string;
}

/**
 * Unsigned transaction
 */
export interface UnsignedTransaction {
  txBody: string;
  inputs: TxInput[];
  outputs: TxOutput[];
  fee: bigint;
  metadata?: Record<string, unknown>;
}

/**
 * Signed transaction
 */
export interface SignedTransaction {
  txBody: string;
  witnesses: string[];
  txHash: string;
}
