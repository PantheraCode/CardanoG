// Cardano Asset Constants

/**
 * Native ADA asset identifier
 */
export const ADA_ASSET_ID = 'lovelace';

/**
 * ADA decimals (1 ADA = 1,000,000 lovelace)
 */
export const ADA_DECIMALS = 6;

/**
 * Lovelace per ADA
 */
export const LOVELACE_PER_ADA = 1_000_000n;

/**
 * Common stablecoin policy IDs (testnet)
 * Note: These are placeholder values and should be updated with actual policy IDs
 */
export const STABLECOIN_POLICIES = {
  USDC_TESTNET: 'placeholder_usdc_policy_id',
  DJED_TESTNET: 'placeholder_djed_policy_id',
  IUSD_TESTNET: 'placeholder_iusd_policy_id',
} as const;

/**
 * Common stablecoin policy IDs (mainnet)
 */
export const STABLECOIN_POLICIES_MAINNET = {
  USDC: 'placeholder_usdc_mainnet_policy_id',
  DJED: 'placeholder_djed_mainnet_policy_id',
  IUSD: 'placeholder_iusd_mainnet_policy_id',
} as const;

/**
 * Stablecoin decimals (typically 6 decimal places)
 */
export const STABLECOIN_DECIMALS = 6;

/**
 * Minimum ADA required in UTXO (min-ada-value)
 */
export const MIN_ADA_UTXO = 1_000_000n; // 1 ADA

/**
 * Minimum ADA for UTXO with native tokens
 */
export const MIN_ADA_WITH_TOKENS = 1_500_000n; // 1.5 ADA

/**
 * Minimum ADA for UTXO with datum
 */
export const MIN_ADA_WITH_DATUM = 2_000_000n; // 2 ADA
