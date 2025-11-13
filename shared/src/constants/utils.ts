// Utility Functions for Cardano Operations

import { LOVELACE_PER_ADA, ADA_DECIMALS } from './assets';

/**
 * Convert ADA to lovelace
 * @param ada - Amount in ADA (can be number or string for precision)
 * @returns Amount in lovelace as bigint
 */
export function adaToLovelace(ada: number | string): bigint {
  const adaNum = typeof ada === 'string' ? parseFloat(ada) : ada;
  return BigInt(Math.floor(adaNum * Number(LOVELACE_PER_ADA)));
}

/**
 * Convert lovelace to ADA
 * @param lovelace - Amount in lovelace as bigint
 * @param decimals - Number of decimal places to return (default: 6)
 * @returns Amount in ADA as number
 */
export function lovelaceToAda(lovelace: bigint, decimals: number = ADA_DECIMALS): number {
  const ada = Number(lovelace) / Number(LOVELACE_PER_ADA);
  return Number(ada.toFixed(decimals));
}

/**
 * Format lovelace amount as ADA string with proper decimals
 * @param lovelace - Amount in lovelace as bigint
 * @param decimals - Number of decimal places (default: 6)
 * @returns Formatted ADA string (e.g., "1.234567 ADA")
 */
export function formatAda(lovelace: bigint, decimals: number = ADA_DECIMALS): string {
  const ada = lovelaceToAda(lovelace, decimals);
  return `${ada.toFixed(decimals)} ADA`;
}

/**
 * Format lovelace amount as compact ADA string
 * @param lovelace - Amount in lovelace as bigint
 * @returns Compact ADA string (e.g., "1.23 ADA" or "1,234.56 ADA")
 */
export function formatAdaCompact(lovelace: bigint): string {
  const ada = lovelaceToAda(lovelace, 2);
  return `${ada.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ADA`;
}

/**
 * Truncate Cardano address for display
 * @param address - Full Cardano address
 * @param prefixLength - Number of characters to show at start (default: 8)
 * @param suffixLength - Number of characters to show at end (default: 8)
 * @returns Truncated address (e.g., "addr1qxy...abc123")
 */
export function truncateAddress(
  address: string,
  prefixLength: number = 8,
  suffixLength: number = 8
): string {
  if (address.length <= prefixLength + suffixLength) {
    return address;
  }
  return `${address.slice(0, prefixLength)}...${address.slice(-suffixLength)}`;
}

/**
 * Format transaction hash for display
 * @param txHash - Transaction hash
 * @param length - Number of characters to show (default: 16)
 * @returns Truncated hash (e.g., "a1b2c3d4...x7y8z9")
 */
export function formatTxHash(txHash: string, length: number = 16): string {
  if (txHash.length <= length) {
    return txHash;
  }
  const halfLength = Math.floor(length / 2);
  return `${txHash.slice(0, halfLength)}...${txHash.slice(-halfLength)}`;
}

/**
 * Parse amount string to lovelace
 * Handles decimal precision properly
 * @param amount - Amount as string (e.g., "1.5")
 * @param decimals - Decimal places for the asset (default: 6 for ADA)
 * @returns Amount in smallest unit as bigint
 */
export function parseAmountToSmallestUnit(amount: string, decimals: number = ADA_DECIMALS): bigint {
  const num = parseFloat(amount);
  if (isNaN(num) || num < 0) {
    throw new Error('Invalid amount');
  }
  const multiplier = BigInt(10 ** decimals);
  return BigInt(Math.floor(num * Number(multiplier)));
}

/**
 * Format smallest unit to decimal amount
 * @param amount - Amount in smallest unit as bigint
 * @param decimals - Decimal places for the asset (default: 6)
 * @returns Amount as decimal number
 */
export function formatSmallestUnitToDecimal(amount: bigint, decimals: number = ADA_DECIMALS): number {
  const divisor = Number(10 ** decimals);
  return Number(amount) / divisor;
}

/**
 * Calculate percentage
 * @param part - Part value as bigint
 * @param total - Total value as bigint
 * @returns Percentage as number (0-100)
 */
export function calculatePercentage(part: bigint, total: bigint): number {
  if (total === 0n) {
    return 0;
  }
  return (Number(part) / Number(total)) * 100;
}

/**
 * Validate and normalize asset ID
 * @param assetId - Asset ID (e.g., "lovelace" or "policyId.assetName")
 * @returns Normalized asset ID
 */
export function normalizeAssetId(assetId: string): string {
  if (assetId === 'lovelace' || assetId === 'ADA' || assetId === '') {
    return 'lovelace';
  }
  return assetId;
}

/**
 * Get asset display name
 * @param assetId - Asset ID
 * @returns Human-readable asset name
 */
export function getAssetDisplayName(assetId: string): string {
  const normalized = normalizeAssetId(assetId);
  if (normalized === 'lovelace') {
    return 'ADA';
  }
  // Extract asset name from policyId.assetName format
  const parts = normalized.split('.');
  return parts.length > 1 ? parts[1] : normalized;
}
