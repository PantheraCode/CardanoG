// Transaction Fee Constants

/**
 * Base transaction fee in lovelace
 */
export const BASE_TX_FEE = 155_381n;

/**
 * Fee per byte in lovelace
 */
export const FEE_PER_BYTE = 44n;

/**
 * Estimated fee for simple payment transaction
 */
export const SIMPLE_PAYMENT_FEE_ESTIMATE = 170_000n; // ~0.17 ADA

/**
 * Estimated fee for smart contract transaction
 */
export const SMART_CONTRACT_FEE_ESTIMATE = 500_000n; // ~0.5 ADA

/**
 * Maximum transaction size in bytes
 */
export const MAX_TX_SIZE = 16_384; // 16 KB

/**
 * Maximum execution units for scripts
 */
export const MAX_EXECUTION_UNITS = {
  memory: 14_000_000,
  steps: 10_000_000_000,
} as const;
