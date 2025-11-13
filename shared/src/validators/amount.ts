// Amount Validation with Decimal Precision

import { z } from 'zod';

/**
 * Cardano uses 6 decimal places for ADA (1 ADA = 1,000,000 lovelace)
 * Stablecoins typically use 6 decimal places as well
 */
export const CARDANO_DECIMALS = 6;
export const MAX_DECIMAL_PLACES = 6;

/**
 * Minimum transaction amount in lovelace (1 ADA minimum for simplicity)
 */
export const MIN_AMOUNT_LOVELACE = 1_000_000n;

/**
 * Maximum safe amount (to prevent overflow)
 */
export const MAX_AMOUNT_LOVELACE = 45_000_000_000_000_000n; // 45 billion ADA

/**
 * Validates decimal precision (max 6 decimal places)
 */
export function hasValidDecimalPrecision(value: number | string): boolean {
  const strValue = value.toString();
  const decimalIndex = strValue.indexOf('.');

  if (decimalIndex === -1) {
    return true; // No decimal places
  }

  const decimalPlaces = strValue.length - decimalIndex - 1;
  return decimalPlaces <= MAX_DECIMAL_PLACES;
}

/**
 * Validates if amount is positive
 */
export function isPositiveAmount(value: number | bigint): boolean {
  if (typeof value === 'bigint') {
    return value > 0n;
  }
  return value > 0;
}

/**
 * Validates if amount is within safe range
 */
export function isWithinSafeRange(value: bigint): boolean {
  return value >= MIN_AMOUNT_LOVELACE && value <= MAX_AMOUNT_LOVELACE;
}

/**
 * Zod schema for amount validation (as number with decimal precision)
 */
export const amountSchema = z
  .number()
  .positive('Amount must be greater than zero')
  .refine(hasValidDecimalPrecision, {
    message: `Amount cannot have more than ${MAX_DECIMAL_PLACES} decimal places`,
  });

/**
 * Zod schema for amount validation (as string for precise decimal handling)
 */
export const amountStringSchema = z
  .string()
  .min(1, 'Amount is required')
  .refine(
    (val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num > 0;
    },
    {
      message: 'Amount must be a positive number',
    }
  )
  .refine(hasValidDecimalPrecision, {
    message: `Amount cannot have more than ${MAX_DECIMAL_PLACES} decimal places`,
  });

/**
 * Zod schema for lovelace amount validation (bigint)
 */
export const lovelaceAmountSchema = z
  .bigint()
  .refine(isPositiveAmount, {
    message: 'Amount must be greater than zero',
  })
  .refine(isWithinSafeRange, {
    message: 'Amount exceeds maximum allowed value',
  });

/**
 * Zod schema for optional amount
 */
export const optionalAmountSchema = z
  .number()
  .positive('Amount must be greater than zero')
  .refine(hasValidDecimalPrecision, {
    message: `Amount cannot have more than ${MAX_DECIMAL_PLACES} decimal places`,
  })
  .optional();
