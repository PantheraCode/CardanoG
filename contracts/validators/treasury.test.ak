use aiken/transaction.{InlineDatum, Output, ScriptContext, Spend, Transaction}
use aiken/transaction/credential.{Address, ScriptCredential, VerificationKeyCredential}
use aiken/transaction/value
use cardanopay/contracts/validators/treasury.{
  Admin, Approve, Approver, Execute, Pending, Proposal, Proposer, Signer,
  SignerRole, TreasuryDatum, TreasuryRedeemer, treasury,
}

// Test addresses
const admin_pkh = #"aabbccdd"

const approver1_pkh = #"11223344"

const approver2_pkh = #"55667788"

const proposer_pkh = #"99aabbcc"

const recipient_pkh = #"ddeeff00"

const recipient_addr =
  Address {
    payment_credential: VerificationKeyCredential(recipient_pkh),
    stake_credential: None,
  }

const script_addr =
  Address {
    payment_credential: ScriptCredential(#"script_hash"),
    stake_credential: None,
  }

// Test: Propose transaction by authorized proposer
test propose_transaction_success() {
  let signers =
    [
      Signer { address: admin_pkh, role: Admin },
      Signer { address: proposer_pkh, role: Proposer },
      Signer { address: approver1_pkh, role: Approver },
      Signer { address: approver2_pkh, role: Approver },
    ]

  let datum =
    TreasuryDatum {
      signers,
      threshold: 2,
      spending_limit: None,
      time_window: None,
      spent_in_window: 0,
      window_start: 0,
      proposals: [],
    }

  let new_proposal =
    Proposal {
      id: proposer_pkh,
      proposer: proposer_pkh,
      recipient: recipient_addr,
      amount: 1000000,
      token_policy: None,
      token_name: None,
      approvals: [],
      status: Pending,
      created_at: 1000,
    }

  let updated_datum =
    TreasuryDatum {
      signers,
      threshold: 2,
      spending_limit: None,
      time_window: None,
      spent_in_window: 0,
      window_start: 0,
      proposals: [new_proposal],
    }

  let output =
    Output {
      address: script_addr,
      value: value.from_lovelace(5000000),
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
      extra_signatories: [proposer_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  treasury(
    datum,
    TreasuryRedeemer.Propose {
      recipient: recipient_addr,
      amount: 1000000,
      token_policy: None,
      token_name: None,
    },
    ctx,
  )
}

// Test: Approve proposal by signer
test approve_proposal_success() {
  let signers =
    [
      Signer { address: admin_pkh, role: Admin },
      Signer { address: approver1_pkh, role: Approver },
      Signer { address: approver2_pkh, role: Approver },
    ]

  let proposal =
    Proposal {
      id: #"proposal1",
      proposer: admin_pkh,
      recipient: recipient_addr,
      amount: 1000000,
      token_policy: None,
      token_name: None,
      approvals: [],
      status: Pending,
      created_at: 1000,
    }

  let datum =
    TreasuryDatum {
      signers,
      threshold: 2,
      spending_limit: None,
      time_window: None,
      spent_in_window: 0,
      window_start: 0,
      proposals: [proposal],
    }

  let updated_proposal =
    Proposal {
      id: #"proposal1",
      proposer: admin_pkh,
      recipient: recipient_addr,
      amount: 1000000,
      token_policy: None,
      token_name: None,
      approvals: [approver1_pkh],
      status: Pending,
      created_at: 1000,
    }

  let updated_datum =
    TreasuryDatum {
      signers,
      threshold: 2,
      spending_limit: None,
      time_window: None,
      spent_in_window: 0,
      window_start: 0,
      proposals: [updated_proposal],
    }

  let output =
    Output {
      address: script_addr,
      value: value.from_lovelace(5000000),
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

  treasury(datum, TreasuryRedeemer.Approve { proposal_id: #"proposal1" }, ctx)
}

// Test: Execute proposal with sufficient approvals
test execute_proposal_success() {
  let signers =
    [
      Signer { address: admin_pkh, role: Admin },
      Signer { address: approver1_pkh, role: Approver },
      Signer { address: approver2_pkh, role: Approver },
    ]

  let proposal =
    Proposal {
      id: #"proposal1",
      proposer: admin_pkh,
      recipient: recipient_addr,
      amount: 1000000,
      token_policy: None,
      token_name: None,
      approvals: [approver1_pkh, approver2_pkh],
      status: Pending,
      created_at: 1000,
    }

  let datum =
    TreasuryDatum {
      signers,
      threshold: 2,
      spending_limit: None,
      time_window: None,
      spent_in_window: 0,
      window_start: 0,
      proposals: [proposal],
    }

  let updated_proposal =
    Proposal {
      id: #"proposal1",
      proposer: admin_pkh,
      recipient: recipient_addr,
      amount: 1000000,
      token_policy: None,
      token_name: None,
      approvals: [approver1_pkh, approver2_pkh],
      status: treasury.Executed,
      created_at: 1000,
    }

  let updated_datum =
    TreasuryDatum {
      signers,
      threshold: 2,
      spending_limit: None,
      time_window: None,
      spent_in_window: 1000000,
      window_start: 0,
      proposals: [updated_proposal],
    }

  let output1 =
    Output {
      address: recipient_addr,
      value: value.from_lovelace(1000000),
      datum: InlineDatum(datum),
      reference_script: None,
    }

  let output2 =
    Output {
      address: script_addr,
      value: value.from_lovelace(4000000),
      datum: InlineDatum(updated_datum),
      reference_script: None,
    }

  let tx =
    Transaction {
      inputs: [],
      reference_inputs: [],
      outputs: [output1, output2],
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
      extra_signatories: [admin_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  treasury(datum, TreasuryRedeemer.Execute { proposal_id: #"proposal1" }, ctx)
}
