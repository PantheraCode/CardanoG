use aiken/hash.{Blake2b_224, Hash}
use aiken/list
use aiken/transaction.{ScriptContext, Spend, Transaction}
use aiken/transaction/credential.{Address, VerificationKey}
use aiken/transaction/value
use cardanopay/contracts/lib/types.{Amount, CardanoAddress, POSIXTime, PubKeyHash}

/// Status of the escrow
pub type EscrowStatus {
  Pending
  Approved
  Released
  Cancelled
}

/// Datum for the escrow validator
pub type EscrowDatum {
  payer: CardanoAddress,
  payee: CardanoAddress,
  amount: Amount,
  deadline: POSIXTime,
  approvers: List<PubKeyHash>,
  required_approvals: Int,
  current_approvals: List<PubKeyHash>,
  status: EscrowStatus,
}

/// Redeemer for the escrow validator
pub type EscrowRedeemer {
  Release
  Cancel
  Approve(PubKeyHash)
}

/// Main validator function for payment escrow
validator {
  fn escrow(datum: EscrowDatum, redeemer: EscrowRedeemer, ctx: ScriptContext) {
    when ctx.purpose is {
      Spend(_) -> {
        let tx = ctx.transaction

        when redeemer is {
          // Release funds to payee
          Release -> {
            // Check deadline has passed OR required approvals met
            let deadline_passed = is_after(datum.deadline, tx.validity_range)
            let approvals_met =
              list.length(datum.current_approvals) >= datum.required_approvals

            // Verify either condition is met
            let can_release = deadline_passed || approvals_met

            // Verify funds go to payee
            let paid_to_payee = has_output_to_address(tx, datum.payee, datum.amount)

            can_release && paid_to_payee
          }

          // Cancel and refund to payer
          Cancel -> {
            // Verify payer signed the transaction
            let payer_signed = is_signed_by_address(tx, datum.payer)

            // Verify deadline has not passed
            let deadline_not_passed =
              is_before(datum.deadline, tx.validity_range)

            // Verify funds returned to payer
            let refunded_to_payer =
              has_output_to_address(tx, datum.payer, datum.amount)

            payer_signed && deadline_not_passed && refunded_to_payer
          }

          // Add approval from authorized approver
          Approve(approver) -> {
            // Verify approver is in the approvers list
            let is_authorized = list.has(datum.approvers, approver)

            // Verify approver hasn't already approved
            let not_duplicate = !list.has(datum.current_approvals, approver)

            // Verify approver signed the transaction
            let approver_signed = list.has(tx.extra_signatories, approver)

            // Verify datum is updated with new approval
            let updated_datum =
              EscrowDatum {
                ..datum,
                current_approvals: list.concat(
                  datum.current_approvals,
                  [approver],
                ),
              }

            let datum_updated = has_continuing_output_with_datum(tx, updated_datum)

            is_authorized && not_duplicate && approver_signed && datum_updated
          }
        }
      }
      _ -> False
    }
  }
}

// Helper functions

/// Check if current time is after the deadline
fn is_after(deadline: POSIXTime, validity_range) -> Bool {
  when validity_range.lower_bound.bound_type is {
    transaction.Finite(lower) -> lower > deadline
    _ -> False
  }
}

/// Check if current time is before the deadline
fn is_before(deadline: POSIXTime, validity_range) -> Bool {
  when validity_range.upper_bound.bound_type is {
    transaction.Finite(upper) -> upper < deadline
    _ -> False
  }
}

/// Check if transaction is signed by address
fn is_signed_by_address(tx: Transaction, addr: CardanoAddress) -> Bool {
  when addr.payment_credential is {
    credential.VerificationKeyCredential(pkh) ->
      list.has(tx.extra_signatories, pkh)
    _ -> False
  }
}

/// Check if transaction has output to address with minimum amount
fn has_output_to_address(
  tx: Transaction,
  addr: CardanoAddress,
  min_amount: Amount,
) -> Bool {
  list.any(
    tx.outputs,
    fn(output) {
      output.address == addr && value.lovelace_of(output.value) >= min_amount
    },
  )
}

/// Check if transaction has continuing output with updated datum
fn has_continuing_output_with_datum(
  tx: Transaction,
  expected_datum: EscrowDatum,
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
