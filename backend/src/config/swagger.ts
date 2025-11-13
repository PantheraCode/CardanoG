import swaggerJsdoc from 'swagger-jsdoc';

// Lazy load config to avoid circular dependency
let _config: any;
const getConfig = () => {
  if (!_config) {
    _config = require('./index').config;
  }
  return _config;
};

const getOptions = (): swaggerJsdoc.Options => ({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CardanoPay API',
      version: '1.0.0',
      description:
        'Enterprise-level decentralized payroll and remittance platform built on Cardano blockchain. ' +
        'Enables businesses, DAOs, and individuals to perform stablecoin-based payments, batch payroll distribution, and multi-signature treasury management.',
      contact: {
        name: 'CardanoPay Support',
        email: 'support@cardanopay.io',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: getConfig().nodeEnv === 'production' ? 'https://api.cardanopay.io' : `http://localhost:${getConfig().port}`,
        description: getConfig().nodeEnv === 'production' ? 'Production server' : 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from /api/auth/verify endpoint after wallet signature verification',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'VALIDATION_ERROR',
                },
                message: {
                  type: 'string',
                  example: 'Invalid request parameters',
                },
                details: {
                  type: 'object',
                  nullable: true,
                },
                timestamp: {
                  type: 'string',
                  format: 'date-time',
                },
              },
            },
          },
        },
        Address: {
          type: 'string',
          pattern: '^addr(_test)?1[a-z0-9]+$',
          example: 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp',
          description: 'Cardano address (mainnet or testnet)',
        },
        TxHash: {
          type: 'string',
          pattern: '^[a-f0-9]{64}$',
          example: '1e043f100dce12d107f679685acd2fc0610e10f72a92d412794c9773d11d8477',
          description: 'Transaction hash (64 hex characters)',
        },
        Asset: {
          type: 'string',
          enum: ['ADA', 'USDC', 'DJED', 'iUSD'],
          example: 'ADA',
          description: 'Supported asset types',
        },
        Amount: {
          type: 'string',
          pattern: '^[0-9]+(\\.[0-9]{1,6})?$',
          example: '100.500000',
          description: 'Amount with up to 6 decimal places',
        },
        TxStatus: {
          type: 'string',
          enum: ['PENDING', 'SUBMITTED', 'CONFIRMED', 'FAILED', 'CANCELLED'],
          description: 'Transaction status',
        },
        ProposalStatus: {
          type: 'string',
          enum: ['PENDING', 'APPROVED', 'EXECUTED', 'REJECTED', 'EXPIRED'],
          description: 'Treasury proposal status',
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'Wallet-based authentication endpoints',
      },
      {
        name: 'Payments',
        description: 'Individual payment operations',
      },
      {
        name: 'Escrow',
        description: 'Escrow payment management',
      },
      {
        name: 'Payroll',
        description: 'Batch payroll operations',
      },
      {
        name: 'Treasury',
        description: 'Multi-signature treasury management',
      },
      {
        name: 'Webhooks',
        description: 'Webhook subscription management',
      },
      {
        name: 'Audit',
        description: 'Audit log access',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API routes
});

let _swaggerSpec: any;
export const getSwaggerSpec = () => {
  if (!_swaggerSpec) {
    _swaggerSpec = swaggerJsdoc(getOptions());
  }
  return _swaggerSpec;
};

// Deprecated: use getSwaggerSpec() instead
export const swaggerSpec = null as any;
