// Cardano Address Validation

import { z } from 'zod';

/**
 * Cardano address validation regex patterns
 * Supports both mainnet and testnet addresses
 */
const CARDANO_ADDRESS_PATTERNS = {
  // Mainnet addresses start with 'addr1'
  mainnet: /^addr1[a-z0-9]{98}$/,
  // Testnet addresses start with 'addr_test1'
  testnet: /^addr_test1[a-z0-9]{98}$/,
  // Enterprise addresses (no staking part)
  enterprise: /^addr(_test)?1[vwxy][a-z0-9]{53}$/,
  // Stake addresses
  stake: /^stake(_test)?1[a-z0-9]{53}$/,
};

/**
 * Validates if a string is a valid Cardano address
 */
export function isValidCardanoAddress(address: string): boolean {
  return (
    CARDANO_ADDRESS_PATTERNS.mainnet.test(address) ||
    CARDANO_ADDRESS_PATTERNS.testnet.test(address) ||
    CARDANO_ADDRESS_PATTERNS.enterprise.test(address)
  );
}

/**
 * Validates if a string is a valid Cardano stake address
 */
export function isValidStakeAddress(address: string): boolean {
  return CARDANO_ADDRESS_PATTERNS.stake.test(address);
}

/**
 * Zod schema for Cardano address validation
 */
export const cardanoAddressSchema = z
  .string()
  .min(1, 'Address is required')
  .refine(isValidCardanoAddress, {
    message: 'Invalid Cardano address format',
  });

/**
 * Zod schema for Cardano stake address validation
 */
export const stakeAddressSchema = z
  .string()
  .min(1, 'Stake address is required')
  .refine(isValidStakeAddress, {
    message: 'Invalid Cardano stake address format',
  });

/**
 * Zod schema for optional Cardano address
 */
export const optionalCardanoAddressSchema = z
  .string()
  .optional()
  .refine((addr) => !addr || isValidCardanoAddress(addr), {
    message: 'Invalid Cardano address format',
  });
