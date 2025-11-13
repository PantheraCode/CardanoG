use aiken/hash.{Blake2b_224, Hash}
use aiken/list
use aiken/transaction.{ScriptContext, Spend, Transaction}
use aiken/transaction/credential.{Address, VerificationKey}
use aiken/transaction/value.{AssetName, PolicyId}
use cardanopay/contracts/lib/types.{Amount, CardanoAddress}

/// Status of the payroll batch
pub type PayrollStatus {
  Pending
  Distributed
  Cancelled
}

/// Individual employee payment entry
pub type PayrollEntry {
  address: CardanoAddress,
  amount: Amount,
}

/// Datum for the payroll validator
pub type PayrollDatum {
  company: CardanoAddress,
  employees: List<PayrollEntry>,
  pay_period: ByteArray,
  total_amount: Amount,
  token_policy: Option<PolicyId>,
  token_name: Option<AssetName>,
  status: PayrollStatus,
}

/// Redeemer for the payroll validator
pub type PayrollRedeemer {
  Distribute
  Cancel
}

/// Main validator function for payroll distribution
validator {
  fn payroll(datum: PayrollDatum, redeemer: PayrollRedeemer, ctx: ScriptContext) {
    when ctx.purpose is {
      Spend(_) -> {
        let tx = ctx.transaction

        when redeemer is {
          // Distribute payroll to all employees
          Distribute -> {
            // Verify company signed the transaction
            let company_signed = is_signed_by_address(tx, datum.company)

            // Verify total amount matches sum of employee amounts
            let sum_valid = verify_total_amount(datum.employees, datum.total_amount)

            // Verify all employees receive correct amounts
            let all_paid =
              verify_all_employees_paid(tx, datum.employees, datum.token_policy, datum.token_name)

            company_signed && sum_valid && all_paid
          }

          // Cancel payroll and refund to company
          Cancel -> {
            // Verify company signed the transaction
            let company_signed = is_signed_by_address(tx, datum.company)

            // Verify status is Pending
            let is_pending =
              when datum.status is {
                Pending -> True
                _ -> False
              }

            // Verify funds returned to company
            let refunded =
              has_output_to_address_with_asset(
                tx,
                datum.company,
                datum.total_amount,
                datum.token_policy,
                datum.token_name,
              )

            company_signed && is_pending && refunded
          }
        }
      }
      _ -> False
    }
  }
}

// Helper functions

/// Check if transaction is signed by address
fn is_signed_by_address(tx: Transaction, addr: CardanoAddress) -> Bool {
  when addr.payment_credential is {
    credential.VerificationKeyCredential(pkh) ->
      list.has(tx.extra_signatories, pkh)
    _ -> False
  }
}

/// Verify total amount equals sum of employee amounts
fn verify_total_amount(employees: List<PayrollEntry>, total: Amount) -> Bool {
  let calculated_total =
    list.foldl(
      employees,
      0,
      fn(entry, acc) { acc + entry.amount },
    )
  calculated_total == total
}

/// Verify all employees receive their payments
fn verify_all_employees_paid(
  tx: Transaction,
  employees: List<PayrollEntry>,
  token_policy: Option<PolicyId>,
  token_name: Option<AssetName>,
) -> Bool {
  list.all(
    employees,
    fn(entry) {
      has_output_to_address_with_asset(
        tx,
        entry.address,
        entry.amount,
        token_policy,
        token_name,
      )
    },
  )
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
            // ADA payment
            let ada_amount = value.lovelace_of(output.value)
            ada_amount >= min_amount
          }
        }

      address_matches && amount_matches
    },
  )
}
