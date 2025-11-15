#!/usr/bin/env node

/**
 * CardanoPay Testnet Setup Script
 * 
 * This script helps you quickly set up the testnet environment
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log('\n🚀 CardanoPay Testnet Setup\n');
  console.log('This script will help you configure your testnet environment.\n');

  // Get Blockfrost API key
  const blockfrostKey = await question('Enter your Blockfrost Preview API key: ');
  
  if (!blockfrostKey || !blockfrostKey.startsWith('preview')) {
    console.log('\n⚠️  Warning: API key should start with "preview" for testnet');
  }

  // Generate JWT secret
  const jwtSecret = require('crypto').randomBytes(32).toString('base64');
  console.log('\n✅ Generated secure JWT secret');

  // Backend .env
  const backendEnvPath = path.join(__dirname, '..', 'backend', '.env');
  const backendEnv = `# CardanoPay Backend - Testnet Configuration
# Generated: ${new Date().toISOString()}

# Server
NODE_ENV="development"
PORT=3001

# Database (Docker Compose)
DATABASE_URL="postgresql://cardanopay:cardanopay_dev_password@localhost:5432/cardanopay"

# Redis (Docker Compose)
REDIS_URL="redis://localhost:6379"

# JWT Authentication
JWT_SECRET="${jwtSecret}"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"

# Cardano Testnet (Preview)
BLOCKFROST_API_KEY="${blockfrostKey}"
BLOCKFROST_NETWORK="preview"

# CORS
CORS_ORIGIN="http://localhost:3000"

# Logging
LOG_LEVEL="debug"
`;

  fs.writeFileSync(backendEnvPath, backendEnv);
  console.log('✅ Created backend/.env');

  // Frontend .env.local
  const frontendEnvPath = path.join(__dirname, '..', 'frontend', '.env.local');
  const frontendEnv = `# CardanoPay Frontend - Testnet Configuration
# Generated: ${new Date().toISOString()}

# Backend API
NEXT_PUBLIC_API_URL="http://localhost:3001"

# Cardano Network
NEXT_PUBLIC_NETWORK="preview"
`;

  fs.writeFileSync(frontendEnvPath, frontendEnv);
  console.log('✅ Created frontend/.env.local');

  console.log('\n📋 Next Steps:\n');
  console.log('1. Get test ADA from faucet:');
  console.log('   https://docs.cardano.org/cardano-testnets/tools/faucet/\n');
  console.log('2. Start Docker services:');
  console.log('   npm run docker:up\n');
  console.log('3. Set up database:');
  console.log('   cd backend && npm run prisma:migrate && npm run prisma:generate\n');
  console.log('4. Start development servers:');
  console.log('   npm run dev\n');
  console.log('5. Open http://localhost:3000 and connect your wallet\n');
  console.log('✨ Setup complete! Check TESTNET_SETUP_GUIDE.md for detailed instructions.\n');

  rl.close();
}

main().catch(error => {
  console.error('Error:', error);
  rl.close();
  process.exit(1);
});
