use aiken/transaction.{InlineDatum, Output, ScriptContext, Spend, Transaction}
use aiken/transaction/credential.{Address, ScriptCredential, VerificationKeyCredential}
use aiken/transaction/value
use cardanopay/contracts/validators/escrow.{
  Approve, Cancel, EscrowDatum, EscrowRedeemer, EscrowStatus, Pending, Release,
  escrow,
}

// Test addresses
const payer_pkh = #"aabbccdd"

const payee_pkh = #"11223344"

const approver1_pkh = #"55667788"

const approver2_pkh = #"99aabbcc"

const payer_addr =
  Address {
    payment_credential: VerificationKeyCredential(payer_pkh),
    stake_credential: None,
  }

const payee_addr =
  Address {
    payment_credential: VerificationKeyCredential(payee_pkh),
    stake_credential: None,
  }

// Test: Release after deadline passes
test release_after_deadline() {
  let datum =
    EscrowDatum {
      payer: payer_addr,
      payee: payee_addr,
      amount: 1000000,
      deadline: 1000,
      approvers: [],
      required_approvals: 0,
      current_approvals: [],
      status: Pending,
    }

  let output =
    Output {
      address: payee_addr,
      value: value.from_lovelace(1000000),
      datum: InlineDatum(datum),
      reference_script: None,
    }

  let tx =
    Transaction {
      inputs: [],
      reference_inputs: [],
      outputs: [output],
      fee: value.zero(),
      mint: value.zero(),
      certificates: [],
      withdrawals: [],
      validity_range: transaction.Interval {
        lower_bound: transaction.IntervalBound {
          bound_type: transaction.Finite(1001),
          is_inclusive: True,
        },
        upper_bound: transaction.IntervalBound {
          bound_type: transaction.PosInf,
          is_inclusive: False,
        },
      },
      extra_signatories: [],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  escrow(datum, Release, ctx)
}

// Test: Release with sufficient approvals
test release_with_approvals() {
  let datum =
    EscrowDatum {
      payer: payer_addr,
      payee: payee_addr,
      amount: 1000000,
      deadline: 2000,
      approvers: [approver1_pkh, approver2_pkh],
      required_approvals: 2,
      current_approvals: [approver1_pkh, approver2_pkh],
      status: Pending,
    }

  let output =
    Output {
      address: payee_addr,
      value: value.from_lovelace(1000000),
      datum: InlineDatum(datum),
      reference_script: None,
    }

  let tx =
    Transaction {
      inputs: [],
      reference_inputs: [],
      outputs: [output],
      fee: value.zero(),
      mint: value.zero(),
      certificates: [],
      withdrawals: [],
      validity_range: transaction.Interval {
        lower_bound: transaction.IntervalBound {
          bound_type: transaction.Finite(1000),
          is_inclusive: True,
        },
        upper_bound: transaction.IntervalBound {
          bound_type: transaction.PosInf,
          is_inclusive: False,
        },
      },
      extra_signatories: [],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  escrow(datum, Release, ctx)
}

// Test: Cancel before deadline by payer
test cancel_before_deadline() {
  let datum =
    EscrowDatum {
      payer: payer_addr,
      payee: payee_addr,
      amount: 1000000,
      deadline: 2000,
      approvers: [],
      required_approvals: 0,
      current_approvals: [],
      status: Pending,
    }

  let output =
    Output {
      address: payer_addr,
      value: value.from_lovelace(1000000),
      datum: InlineDatum(datum),
      reference_script: None,
    }

  let tx =
    Transaction {
      inputs: [],
      reference_inputs: [],
      outputs: [output],
      fee: value.zero(),
      mint: value.zero(),
      certificates: [],
      withdrawals: [],
      validity_range: transaction.Interval {
        lower_bound: transaction.IntervalBound {
          bound_type: transaction.Finite(1000),
          is_inclusive: True,
        },
        upper_bound: transaction.IntervalBound {
          bound_type: transaction.Finite(1999),
          is_inclusive: True,
        },
      },
      extra_signatories: [payer_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  escrow(datum, Cancel, ctx)
}

// Test: Approve by authorized approver
test approve_by_authorized() {
  let datum =
    EscrowDatum {
      payer: payer_addr,
      payee: payee_addr,
      amount: 1000000,
      deadline: 2000,
      approvers: [approver1_pkh, approver2_pkh],
      required_approvals: 2,
      current_approvals: [],
      status: Pending,
    }

  let updated_datum =
    EscrowDatum {
      payer: payer_addr,
      payee: payee_addr,
      amount: 1000000,
      deadline: 2000,
      approvers: [approver1_pkh, approver2_pkh],
      required_approvals: 2,
      current_approvals: [approver1_pkh],
      status: Pending,
    }

  let output =
    Output {
      address: Address {
        payment_credential: ScriptCredential(#"script_hash"),
        stake_credential: None,
      },
      value: value.from_lovelace(1000000),
      datum: InlineDatum(updated_datum),
      reference_script: None,
    }

  let tx =
    Transaction {
      inputs: [],
      reference_inputs: [],
      outputs: [output],
      fee: value.zero(),
      mint: value.zero(),
      certificates: [],
      withdrawals: [],
      validity_range: transaction.Interval {
        lower_bound: transaction.IntervalBound {
          bound_type: transaction.Finite(1000),
          is_inclusive: True,
        },
        upper_bound: transaction.IntervalBound {
          bound_type: transaction.PosInf,
          is_inclusive: False,
        },
      },
      extra_signatories: [approver1_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  escrow(datum, Approve(approver1_pkh), ctx)
}
