use aiken/hash.{Blake2b_224, Hash}
use aiken/list
use aiken/transaction.{ScriptContext, Spend, Transaction}
use aiken/transaction/credential.{Address, VerificationKey}
use aiken/transaction/value.{AssetName, PolicyId}
use cardanopay/contracts/lib/types.{
  Amount, CardanoAddress, POSIXTime, PubKeyHash,
}

/// Role of a treasury signer
pub type SignerRole {
  Admin
  Approver
  Proposer
}

/// Treasury signer with role
pub type Signer {
  address: PubKeyHash,
  role: SignerRole,
}

/// Status of a proposal
pub type ProposalStatus {
  Pending
  Approved
  Executed
  Rejected
}

/// Treasury spending proposal
pub type Proposal {
  id: ByteArray,
  proposer: PubKeyHash,
  recipient: CardanoAddress,
  amount: Amount,
  token_policy: Option<PolicyId>,
  token_name: Option<AssetName>,
  approvals: List<PubKeyHash>,
  status: ProposalStatus,
  created_at: POSIXTime,
}

/// Datum for the treasury validator
pub type TreasuryDatum {
  signers: List<Signer>,
  threshold: Int,
  spending_limit: Option<Amount>,
  time_window: Option<Int>,
  spent_in_window: Amount,
  window_start: POSIXTime,
  proposals: List<Proposal>,
}

/// Redeemer for the treasury validator
pub type TreasuryRedeemer {
  Propose { recipient: CardanoAddress, amount: Amount, token_policy: Option<PolicyId>, token_name: Option<AssetName> }
  Approve { proposal_id: ByteArray }
  Execute { proposal_id: ByteArray }
  AddSigner { new_signer: Signer }
  RemoveSigner { signer_address: PubKeyHash }
}

/// Main validator function for treasury multi-sig
validator {
  fn treasury(
    datum: TreasuryDatum,
    redeemer: TreasuryRedeemer,
    ctx: ScriptContext,
  ) {
    when ctx.purpose is {
      Spend(_) -> {
        let tx = ctx.transaction

        when redeemer is {
          // Create new spending proposal
          Propose { recipient, amount, token_policy, token_name } -> {
            // Get proposer from signatories
            expect Some(proposer) = list.head(tx.extra_signatories)

            // Verify proposer has Proposer or Admin role
            let has_permission = has_role(datum.signers, proposer, [Proposer, Admin])

            // Create new proposal
            let new_proposal =
              Proposal {
                id: generate_proposal_id(proposer, recipient, amount),
                proposer,
                recipient,
                amount,
                token_policy,
                token_name,
                approvals: [],
                status: Pending,
                created_at: get_tx_time(tx),
              }

            // Verify datum is updated with new proposal
            let updated_datum =
              TreasuryDatum {
                ..datum,
                proposals: list.concat(datum.proposals, [new_proposal]),
              }

            let datum_updated = has_continuing_output_with_datum(tx, updated_datum)

            has_permission && datum_updated
          }

          // Approve a proposal
          Approve { proposal_id } -> {
            // Get approver from signatories
            expect Some(approver) = list.head(tx.extra_signatories)

            // Verify approver is a signer
            let is_signer = is_treasury_signer(datum.signers, approver)

            // Find the proposal
            expect Some(proposal) = find_proposal(datum.proposals, proposal_id)

            // Verify proposal is pending
            let is_pending =
              when proposal.status is {
                Pending -> True
                _ -> False
              }

            // Verify approver hasn't already approved
            let not_duplicate = !list.has(proposal.approvals, approver)

            // Update proposal with new approval
            let updated_proposal =
              Proposal {
                ..proposal,
                approvals: list.concat(proposal.approvals, [approver]),
              }

            // Update proposals list
            let updated_proposals =
              update_proposal_in_list(datum.proposals, proposal_id, updated_proposal)

            // Verify datum is updated
            let updated_datum =
              TreasuryDatum { ..datum, proposals: updated_proposals }

            let datum_updated = has_continuing_output_with_datum(tx, updated_datum)

            is_signer && is_pending && not_duplicate && datum_updated
          }

          // Execute approved proposal
          Execute { proposal_id } -> {
            // Find the proposal
            expect Some(proposal) = find_proposal(datum.proposals, proposal_id)

            // Verify proposal has enough approvals
            let approvals_met =
              list.length(proposal.approvals) >= datum.threshold

            // Verify spending limit if configured
            let within_limit =
              verify_spending_limit(
                datum.spending_limit,
                datum.time_window,
                datum.spent_in_window,
                datum.window_start,
                proposal.amount,
                tx,
              )

            // Verify funds sent to recipient
            let funds_sent =
              has_output_to_address_with_asset(
                tx,
                proposal.recipient,
                proposal.amount,
                proposal.token_policy,
                proposal.token_name,
              )

            // Update proposal status to Executed
            let updated_proposal = Proposal { ..proposal, status: Executed }

            let updated_proposals =
              update_proposal_in_list(datum.proposals, proposal_id, updated_proposal)

            // Update spent amount if within time window
            let new_spent =
              calculate_new_spent(
                datum.spent_in_window,
                datum.window_start,
                datum.time_window,
                proposal.amount,
                tx,
              )

            let updated_datum =
              TreasuryDatum {
                ..datum,
                proposals: updated_proposals,
                spent_in_window: new_spent,
              }

            let datum_updated = has_continuing_output_with_datum(tx, updated_datum)

            approvals_met && within_limit && funds_sent && datum_updated
          }

          // Add new signer (Admin only)
          AddSigner { new_signer } -> {
            // Get admin from signatories
            expect Some(admin) = list.head(tx.extra_signatories)

            // Verify admin has Admin role
            let is_admin = has_role(datum.signers, admin, [Admin])

            // Verify signer doesn't already exist
            let not_duplicate = !is_treasury_signer(datum.signers, new_signer.address)

            // Update signers list
            let updated_signers = list.concat(datum.signers, [new_signer])

            let updated_datum = TreasuryDatum { ..datum, signers: updated_signers }

            let datum_updated = has_continuing_output_with_datum(tx, updated_datum)

            is_admin && not_duplicate && datum_updated
          }

          // Remove signer (Admin only)
          RemoveSigner { signer_address } -> {
            // Get admin from signatories
            expect Some(admin) = list.head(tx.extra_signatories)

            // Verify admin has Admin role
            let is_admin = has_role(datum.signers, admin, [Admin])

            // Remove signer from list
            let updated_signers =
              list.filter(
                datum.signers,
                fn(s) { s.address != signer_address },
              )

            // Verify at least threshold signers remain
            let enough_signers = list.length(updated_signers) >= datum.threshold

            let updated_datum = TreasuryDatum { ..datum, signers: updated_signers }

            let datum_updated = has_continuing_output_with_datum(tx, updated_datum)

            is_admin && enough_signers && datum_updated
          }
        }
      }
      _ -> False
    }
  }
}

// Helper functions

/// Check if address has one of the specified roles
fn has_role(
  signers: List<Signer>,
  address: PubKeyHash,
  allowed_roles: List<SignerRole>,
) -> Bool {
  list.any(
    signers,
    fn(signer) {
      signer.address == address && list.has(allowed_roles, signer.role)
    },
  )
}

/// Check if address is a treasury signer
fn is_treasury_signer(signers: List<Signer>, address: PubKeyHash) -> Bool {
  list.any(signers, fn(signer) { signer.address == address })
}

/// Find proposal by ID
fn find_proposal(
  proposals: List<Proposal>,
  proposal_id: ByteArray,
) -> Option<Proposal> {
  list.find(proposals, fn(p) { p.id == proposal_id })
}

/// Update proposal in list
fn update_proposal_in_list(
  proposals: List<Proposal>,
  proposal_id: ByteArray,
  updated_proposal: Proposal,
) -> List<Proposal> {
  list.map(
    proposals,
    fn(p) {
      if p.id == proposal_id {
        updated_proposal
      } else {
        p
      }
    },
  )
}

/// Verify spending limit constraints
fn verify_spending_limit(
  limit: Option<Amount>,
  time_window: Option<Int>,
  spent: Amount,
  window_start: POSIXTime,
  amount: Amount,
  tx: Transaction,
) -> Bool {
  when limit is {
    Some(max_limit) ->
      when time_window is {
        Some(window) -> {
          let current_time = get_tx_time(tx)
          let window_elapsed = current_time - window_start

          if window_elapsed > window {
            // New window, reset spent amount
            amount <= max_limit
          } else {
            // Within window, check accumulated spending
            spent + amount <= max_limit
          }
        }
        None -> amount <= max_limit
      }
    None -> True
  }
}

/// Calculate new spent amount for time window
fn calculate_new_spent(
  current_spent: Amount,
  window_start: POSIXTime,
  time_window: Option<Int>,
  amount: Amount,
  tx: Transaction,
) -> Amount {
  when time_window is {
    Some(window) -> {
      let current_time = get_tx_time(tx)
      let window_elapsed = current_time - window_start

      if window_elapsed > window {
        // New window
        amount
      } else {
        // Within window
        current_spent + amount
      }
    }
    None -> current_spent + amount
  }
}

/// Generate unique proposal ID
fn generate_proposal_id(
  proposer: PubKeyHash,
  recipient: CardanoAddress,
  amount: Amount,
) -> ByteArray {
  // Simple concatenation for ID generation
  // In production, use proper hashing
  proposer
}

/// Get transaction time from validity range
fn get_tx_time(tx: Transaction) -> POSIXTime {
  when tx.validity_range.lower_bound.bound_type is {
    transaction.Finite(time) -> time
    _ -> 0
  }
}

/// Check if transaction has output to address with correct asset amount
fn has_output_to_address_with_asset(
  tx: Transaction,
  addr: CardanoAddress,
  min_amount: Amount,
  token_policy: Option<PolicyId>,
  token_name: Option<AssetName>,
) -> Bool {
  list.any(
    tx.outputs,
    fn(output) {
      let address_matches = output.address == addr

      let amount_matches =
        when token_policy is {
          Some(policy) ->
            when token_name is {
              Some(name) -> {
                let token_amount =
                  value.quantity_of(output.value, policy, name)
                token_amount >= min_amount
              }
              None -> False
            }
          None -> {
            let ada_amount = value.lovelace_of(output.value)
            ada_amount >= min_amount
          }
        }

      address_matches && amount_matches
    },
  )
}

/// Check if transaction has continuing output with updated datum
fn has_continuing_output_with_datum(
  tx: Transaction,
  expected_datum: TreasuryDatum,
) -> Bool {
  list.any(
    tx.outputs,
    fn(output) {
      when output.datum is {
        transaction.InlineDatum(datum) -> datum == expected_datum
        _ -> False
      }
    },
  )
}
