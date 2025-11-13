use aiken/transaction.{InlineDatum, Output, ScriptContext, Spend, Transaction}
use aiken/transaction/credential.{Address, VerificationKeyCredential}
use aiken/transaction/value
use cardanopay/contracts/validators/payroll.{
  Cancel, Distribute, PayrollDatum, PayrollEntry, PayrollRedeemer, PayrollStatus,
  Pending, payroll,
}

// Test addresses
const company_pkh = #"aabbccdd"

const employee1_pkh = #"11223344"

const employee2_pkh = #"55667788"

const company_addr =
  Address {
    payment_credential: VerificationKeyCredential(company_pkh),
    stake_credential: None,
  }

const employee1_addr =
  Address {
    payment_credential: VerificationKeyCredential(employee1_pkh),
    stake_credential: None,
  }

const employee2_addr =
  Address {
    payment_credential: VerificationKeyCredential(employee2_pkh),
    stake_credential: None,
  }

// Test: Distribute payroll to all employees
test distribute_payroll_success() {
  let employees =
    [
      PayrollEntry { address: employee1_addr, amount: 500000 },
      PayrollEntry { address: employee2_addr, amount: 300000 },
    ]

  let datum =
    PayrollDatum {
      company: company_addr,
      employees,
      pay_period: "2024-01",
      total_amount: 800000,
      token_policy: None,
      token_name: None,
      status: Pending,
    }

  let output1 =
    Output {
      address: employee1_addr,
      value: value.from_lovelace(500000),
      datum: InlineDatum(datum),
      reference_script: None,
    }

  let output2 =
    Output {
      address: employee2_addr,
      value: value.from_lovelace(300000),
      datum: InlineDatum(datum),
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
      extra_signatories: [company_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  payroll(datum, Distribute, ctx)
}

// Test: Cancel payroll and refund to company
test cancel_payroll_success() {
  let employees =
    [
      PayrollEntry { address: employee1_addr, amount: 500000 },
      PayrollEntry { address: employee2_addr, amount: 300000 },
    ]

  let datum =
    PayrollDatum {
      company: company_addr,
      employees,
      pay_period: "2024-01",
      total_amount: 800000,
      token_policy: None,
      token_name: None,
      status: Pending,
    }

  let output =
    Output {
      address: company_addr,
      value: value.from_lovelace(800000),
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
      extra_signatories: [company_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  payroll(datum, Cancel, ctx)
}

// Test: Verify total amount validation
test total_amount_must_match() {
  let employees =
    [
      PayrollEntry { address: employee1_addr, amount: 500000 },
      PayrollEntry { address: employee2_addr, amount: 300000 },
    ]

  // Total is incorrect (should be 800000)
  let datum =
    PayrollDatum {
      company: company_addr,
      employees,
      pay_period: "2024-01",
      total_amount: 900000,
      token_policy: None,
      token_name: None,
      status: Pending,
    }

  let output1 =
    Output {
      address: employee1_addr,
      value: value.from_lovelace(500000),
      datum: InlineDatum(datum),
      reference_script: None,
    }

  let output2 =
    Output {
      address: employee2_addr,
      value: value.from_lovelace(300000),
      datum: InlineDatum(datum),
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
      extra_signatories: [company_pkh],
      redeemers: [],
      datums: [],
      id: #"",
    }

  let ctx =
    ScriptContext {
      purpose: Spend(transaction.OutputReference { transaction_id: #"", output_index: 0 }),
      transaction: tx,
    }

  !payroll(datum, Distribute, ctx)
}
