// Cardano Network Constants

/**
 * Cardano network types
 */
export enum CardanoNetwork {
  Mainnet = 'mainnet',
  Testnet = 'testnet',
  Preview = 'preview',
  Preprod = 'preprod',
}

/**
 * Blockfrost API endpoints
 */
export const BLOCKFROST_ENDPOINTS = {
  [CardanoNetwork.Mainnet]: 'https://cardano-mainnet.blockfrost.io/api/v0',
  [CardanoNetwork.Testnet]: 'https://cardano-testnet.blockfrost.io/api/v0',
  [CardanoNetwork.Preview]: 'https://cardano-preview.blockfrost.io/api/v0',
  [CardanoNetwork.Preprod]: 'https://cardano-preprod.blockfrost.io/api/v0',
} as const;

/**
 * Koios API endpoints (fallback)
 */
export const KOIOS_ENDPOINTS = {
  [CardanoNetwork.Mainnet]: 'https://api.koios.rest/api/v1',
  [CardanoNetwork.Testnet]: 'https://testnet.koios.rest/api/v1',
  [CardanoNetwork.Preview]: 'https://preview.koios.rest/api/v1',
  [CardanoNetwork.Preprod]: 'https://preprod.koios.rest/api/v1',
} as const;

/**
 * Network magic numbers
 */
export const NETWORK_MAGIC = {
  [CardanoNetwork.Mainnet]: 764824073,
  [CardanoNetwork.Testnet]: 1097911063,
  [CardanoNetwork.Preview]: 2,
  [CardanoNetwork.Preprod]: 1,
} as const;

/**
 * Block confirmation requirements
 */
export const CONFIRMATION_BLOCKS = {
  [CardanoNetwork.Mainnet]: 15, // ~5 minutes
  [CardanoNetwork.Testnet]: 10,
  [CardanoNetwork.Preview]: 10,
  [CardanoNetwork.Preprod]: 10,
} as const;

/**
 * Average block time in seconds
 */
export const BLOCK_TIME_SECONDS = 20;

/**
 * Transaction polling interval in milliseconds
 */
export const TX_POLLING_INTERVAL_MS = 10_000; // 10 seconds

/**
 * Blockchain indexer sync interval in milliseconds
 */
export const INDEXER_SYNC_INTERVAL_MS = 20_000; // 20 seconds
