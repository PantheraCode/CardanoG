#!/usr/bin/env node

/**
 * Test Cardano Testnet Connection
 * 
 * Verifies that your Blockfrost API key works and can connect to Preview testnet
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', 'backend', '.env') });

async function testConnection() {
  console.log('\n🔍 Testing Cardano Testnet Connection...\n');

  const apiKey = process.env.BLOCKFROST_API_KEY;
  const network = process.env.BLOCKFROST_NETWORK || 'preview';

  if (!apiKey) {
    console.error('❌ BLOCKFROST_API_KEY not found in backend/.env');
    console.log('\nRun: node scripts/setup-testnet.js\n');
    process.exit(1);
  }

  console.log(`Network: ${network}`);
  console.log(`API Key: ${apiKey.substring(0, 15)}...`);

  try {
    // Test 1: Get network info
    console.log('\n📡 Test 1: Fetching network information...');
    const networkResponse = await fetch(
      `https://cardano-${network}.blockfrost.io/api/v0/network`,
      {
        headers: { 'project_id': apiKey }
      }
    );

    if (!networkResponse.ok) {
      throw new Error(`HTTP ${networkResponse.status}: ${await networkResponse.text()}`);
    }

    const networkData = await networkResponse.json();
    console.log('✅ Network connected');
    console.log(`   Supply: ${(networkData.supply.circulating / 1000000).toFixed(2)} ADA`);

    // Test 2: Get latest block
    console.log('\n📦 Test 2: Fetching latest block...');
    const blockResponse = await fetch(
      `https://cardano-${network}.blockfrost.io/api/v0/blocks/latest`,
      {
        headers: { 'project_id': apiKey }
      }
    );

    if (!blockResponse.ok) {
      throw new Error(`HTTP ${blockResponse.status}: ${await blockResponse.text()}`);
    }

    const blockData = await blockResponse.json();
    console.log('✅ Latest block fetched');
    console.log(`   Height: ${blockData.height}`);
    console.log(`   Time: ${new Date(blockData.time * 1000).toLocaleString()}`);

    // Test 3: Check faucet address (to verify network is active)
    console.log('\n💧 Test 3: Checking faucet address...');
    const faucetAddress = 'addr_test1qqr585tvlc7ylnqvz8pyqwauzrdu0mxag3m7q56grgmgu7sxu2hyfhlkwuxupa9d5085eunq2qywy7hvmvej456flknswgndm3';
    
    const addressResponse = await fetch(
      `https://cardano-${network}.blockfrost.io/api/v0/addresses/${faucetAddress}`,
      {
        headers: { 'project_id': apiKey }
      }
    );

    if (!addressResponse.ok) {
      throw new Error(`HTTP ${addressResponse.status}: ${await addressResponse.text()}`);
    }

    const addressData = await addressResponse.json();
    console.log('✅ Faucet address accessible');
    console.log(`   Type: ${addressData.type}`);

    console.log('\n✨ All tests passed! Your testnet connection is working.\n');
    console.log('Next steps:');
    console.log('1. Get test ADA: https://docs.cardano.org/cardano-testnets/tools/faucet/');
    console.log('2. Start services: npm run docker:up');
    console.log('3. Start dev servers: npm run dev\n');

  } catch (error) {
    console.error('\n❌ Connection test failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('- Verify your Blockfrost API key is correct');
    console.log('- Ensure you created a Preview network project on Blockfrost');
    console.log('- Check your internet connection');
    console.log('- Visit https://blockfrost.io/dashboard to verify your project\n');
    process.exit(1);
  }
}

testConnection();
