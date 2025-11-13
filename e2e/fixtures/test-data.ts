/**
 * Test data for E2E tests
 */

export const testData = {
  // Payment test data
  payment: {
    validAmount: '100',
    validRecipient: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
    invalidRecipient: 'invalid_address',
    zeroAmount: '0',
    negativeAmount: '-10',
    largeAmount: '1000000',
  },

  // Payroll test data
  payroll: {
    payPeriod: '2024-01',
    employees: [
      {
        name: 'John Doe',
        address: 'addr_test1qr3w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i8j0k2l4m6n',
        amount: '1000',
      },
      {
        name: 'Jane Smith',
        address: 'addr_test1qp8q0r2s4t6u8v0w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i',
        amount: '1500',
      },
    ],
    csvContent: `name,address,amount
John Doe,addr_test1qr3w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i8j0k2l4m6n,1000
Jane Smith,addr_test1qp8q0r2s4t6u8v0w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i,1500`,
  },

  // Treasury test data
  treasury: {
    name: 'Test Treasury',
    threshold: 2,
    signers: [
      {
        address: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
        role: 'Admin',
      },
      {
        address: 'addr_test1qpw0djgj0x59ngrjvqthn7enhvruxnsavsw5th63la3mjel3tkc974sr23jmlzgq5zda4gtv8k9cy38756r9y3qgmkqqjz6aa7',
        role: 'Approver',
      },
      {
        address: 'addr_test1qr5c3y8jlk3h7x9p2m4n6b8v0c1x3z5a7s9d1f3g5h7j9k2l4m6n8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6j8k',
        role: 'Approver',
      },
    ],
    proposal: {
      recipient: 'addr_test1qr3w2x4y6z8a0b2c4d6e8f0g2h4i6j8k0l2m4n6o8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6i8j0k2l4m6n',
      amount: '500',
      description: 'Test payment proposal',
    },
  },

  // Escrow test data
  escrow: {
    payee: 'addr_test1qpw0djgj0x59ngrjvqthn7enhvruxnsavsw5th63la3mjel3tkc974sr23jmlzgq5zda4gtv8k9cy38756r9y3qgmkqqjz6aa7',
    amount: '250',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    approvers: [
      'addr_test1qr5c3y8jlk3h7x9p2m4n6b8v0c1x3z5a7s9d1f3g5h7j9k2l4m6n8p0q2r4s6t8u0v2w4x6y8z0a2b4c6d8e0f2g4h6j8k',
    ],
    requiredApprovals: 1,
  },

  // API endpoints
  api: {
    baseUrl: process.env.BACKEND_URL || 'http://localhost:3001',
    endpoints: {
      auth: {
        challenge: '/api/auth/challenge',
        verify: '/api/auth/verify',
        refresh: '/api/auth/refresh',
        logout: '/api/auth/logout',
      },
      payments: {
        send: '/api/payments/send',
        estimate: '/api/payments/estimate',
        history: '/api/payments/history',
        details: (id: string) => `/api/payments/${id}`,
      },
      payroll: {
        create: '/api/payroll/create',
        submit: (id: string) => `/api/payroll/${id}/submit`,
        history: '/api/payroll/history',
      },
      treasury: {
        create: '/api/treasury/create',
        propose: '/api/treasury/propose',
        approve: '/api/treasury/approve',
        execute: '/api/treasury/execute',
        pending: '/api/treasury/pending',
        balance: '/api/treasury/balance',
      },
    },
  },

  // Timeouts for async operations
  timeouts: {
    walletConnection: 5000,
    authentication: 5000,
    transactionSubmission: 10000,
    blockchainConfirmation: 30000,
    apiRequest: 5000,
  },
};
