// Shared types for CardanoPay contracts

use aiken/hash.{Blake2b_224, Hash}
use aiken/transaction/credential.{Address, VerificationKey}

/// Represents a Cardano address
pub type CardanoAddress =
  Address

/// Represents a verification key hash
pub type PubKeyHash =
  Hash<Blake2b_224, VerificationKey>

/// Represents a POSIX timestamp in milliseconds
pub type POSIXTime =
  Int

/// Represents an asset amount in lovelace or token units
pub type Amount =
  Int
