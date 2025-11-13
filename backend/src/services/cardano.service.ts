import { BlockfrostProvider, MeshWallet, Transaction } from '@meshsdk/core';
import { BlockFrostAPI } from '@blockfrost/blockfrost-js';
import { config } from '../config';
import {
  Address,
  AssetId,
  Balance,
  UTxO,
  AssetBalance,
  EscrowDatum,
  EscrowRedeemer,
  PayrollDatum,
  PayrollRedeemer,
  TreasuryDatum,
  TreasuryRedeemer,
} from '@cardanopay/shared';

/**
 * Network type for Cardano
 */
type Network = 'preview' | 'preprod' | 'mainnet';

/**
 * CardanoService using Mesh SDK
 * Handles all blockchain interactions
 */
export class CardanoService {
  private provider: BlockfrostProvider | null = null;
  private blockfrostAPI: BlockFrostAPI | null = null;
  private network: Network;
  private isHealthy: boolean = false;

  constructor() {
    this.network = config.cardano.blockfrost.network as Network;
  }

  /**
   * Initialize the Cardano service
   */
  async initialize(): Promise<void> {
    try {
      // Initialize Blockfrost API client directly
      this.blockfrostAPI = new BlockFrostAPI({
        projectId: config.cardano.blockfrost.apiKey,
        network: this.network,
      });

      // Initialize Mesh provider with network
      // Mesh SDK expects network as 0 (mainnet), 1 (preprod), or 2 (preview)
      const networkId = this.network === 'mainnet' ? 0 : this.network === 'preprod' ? 1 : 2;
      
      this.provider = new BlockfrostProvider(
        config.cardano.blockfrost.apiKey,
        networkId
      );

      // Test connection using Blockfrost API directly
      const isHealthy = await this.checkHealth();

      console.log('✅ Cardano service initialized');
      console.log(`   Network: ${this.network} (ID: ${networkId})`);
      console.log(`   Provider: Blockfrost`);
      console.log(`   Health: ${isHealthy ? 'Connected ✅' : 'Disconnected ❌'}`);
      
      this.isHealthy = isHealthy;
    } catch (error) {
      console.error('❌ Failed to initialize Cardano service:', error);
      console.error('   Error details:', error);
      this.isHealthy = false;
      // Don't throw - allow app to start even if Cardano is unavailable
    }
  }

  /**
   * Check if the service is healthy
   */
  async checkHealth(): Promise<boolean> {
    try {
      if (!this.blockfrostAPI) {
        console.log('   Health check: Blockfrost API not initialized');
        return false;
      }

      // Try to fetch latest block using Blockfrost API directly
      console.log('   Health check: Fetching latest block...');
      const latestBlock = await this.blockfrostAPI.blocksLatest();
      console.log('   Health check: Latest block received - Height:', latestBlock.height);
      this.isHealthy = !!latestBlock;
      return this.isHealthy;
    } catch (error) {
      console.error('   Health check failed:', error instanceof Error ? error.message : String(error));
      this.isHealthy = false;
      return false;
    }
  }

  /**
   * Get network information
   */
  getNetworkInfo(): { network: string; isHealthy: boolean } {
    return {
      network: this.network.charAt(0).toUpperCase() + this.network.slice(1),
      isHealthy: this.isHealthy,
    };
  }

  /**
   * Get balance for an address
   */
  async getBalance(address: Address): Promise<Balance> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const utxos = await this.provider.fetchAddressUTxOs(address);
      
      const balance: Balance = {
        lovelace: '0',
        assets: [],
      };

      // Sum up all UTxOs
      for (const utxo of utxos) {
        // Add lovelace
        const lovelace = BigInt(balance.lovelace) + BigInt(utxo.output.amount[0].quantity);
        balance.lovelace = lovelace.toString();

        // Add assets
        for (let i = 1; i < utxo.output.amount.length; i++) {
          const asset = utxo.output.amount[i];
          const existingAsset = balance.assets.find(a => a.unit === asset.unit);
          
          if (existingAsset) {
            const newQuantity = BigInt(existingAsset.quantity) + BigInt(asset.quantity);
            existingAsset.quantity = newQuantity.toString();
          } else {
            balance.assets.push({
              unit: asset.unit,
              quantity: asset.quantity,
            });
          }
        }
      }

      return balance;
    } catch (error) {
      console.error('Error fetching balance:', error);
      throw new Error(`Failed to fetch balance for address ${address}`);
    }
  }

  /**
   * Get UTxOs for an address
   */
  async getUTxOs(address: Address): Promise<UTxO[]> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const utxos = await this.provider.fetchAddressUTxOs(address);
      
      return utxos.map(utxo => ({
        txHash: utxo.input.txHash,
        outputIndex: utxo.input.outputIndex,
        address: utxo.output.address,
        amount: {
          lovelace: utxo.output.amount[0].quantity,
          assets: utxo.output.amount.slice(1).map(a => ({
            unit: a.unit,
            quantity: a.quantity,
          })),
        },
        datum: utxo.output.plutusData,
      }));
    } catch (error) {
      console.error('Error fetching UTxOs:', error);
      throw new Error(`Failed to fetch UTxOs for address ${address}`);
    }
  }

  /**
   * Get script UTxOs
   */
  async getScriptUTxOs(scriptAddress: Address): Promise<UTxO[]> {
    return this.getUTxOs(scriptAddress);
  }

  /**
   * Build a simple payment transaction
   */
  async buildPaymentTx(
    senderAddress: Address,
    recipientAddress: Address,
    amount: string,
    asset: AssetId = 'lovelace'
  ): Promise<string> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const tx = new Transaction({ initiator: this.provider });
      
      if (asset === 'lovelace') {
        tx.sendLovelace(recipientAddress, amount);
      } else {
        tx.sendAssets(recipientAddress, [{ unit: asset, quantity: amount }]);
      }

      const unsignedTx = await tx.build();
      return unsignedTx;
    } catch (error) {
      console.error('Error building payment transaction:', error);
      throw new Error('Failed to build payment transaction');
    }
  }

  /**
   * Build escrow lock transaction
   */
  async buildEscrowLockTx(
    senderAddress: Address,
    scriptAddress: Address,
    amount: string,
    asset: AssetId,
    datum: EscrowDatum
  ): Promise<string> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const tx = new Transaction({ initiator: this.provider });
      
      // Send to script address with datum
      if (asset === 'lovelace') {
        tx.sendLovelace(
          { address: scriptAddress, datum: { value: datum } },
          amount
        );
      } else {
        tx.sendAssets(
          { address: scriptAddress, datum: { value: datum } },
          [{ unit: asset, quantity: amount }]
        );
      }

      const unsignedTx = await tx.build();
      return unsignedTx;
    } catch (error) {
      console.error('Error building escrow lock transaction:', error);
      throw new Error('Failed to build escrow lock transaction');
    }
  }

  /**
   * Build escrow release transaction
   */
  async buildEscrowReleaseTx(
    signerAddress: Address,
    escrowUtxo: UTxO,
    recipientAddress: Address,
    redeemer: EscrowRedeemer
  ): Promise<string> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const tx = new Transaction({ initiator: this.provider });
      
      // Spend from script with redeemer
      tx.redeemValue({
        value: escrowUtxo,
        script: {
          version: 'V2',
          code: '', // Script code should be loaded from plutus.json
        },
        redeemer: { data: redeemer },
      });

      // Send to recipient
      tx.sendLovelace(recipientAddress, escrowUtxo.amount.lovelace);

      const unsignedTx = await tx.build();
      return unsignedTx;
    } catch (error) {
      console.error('Error building escrow release transaction:', error);
      throw new Error('Failed to build escrow release transaction');
    }
  }

  /**
   * Build payroll transaction
   */
  async buildPayrollTx(
    senderAddress: Address,
    scriptAddress: Address,
    entries: Array<{ recipient: Address; amount: string; asset: AssetId }>,
    datum: PayrollDatum
  ): Promise<string> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const tx = new Transaction({ initiator: this.provider });
      
      // Calculate total amount needed
      let totalLovelace = BigInt(0);
      const assetTotals = new Map<string, bigint>();

      for (const entry of entries) {
        if (entry.asset === 'lovelace') {
          totalLovelace += BigInt(entry.amount);
        } else {
          const current = assetTotals.get(entry.asset) || BigInt(0);
          assetTotals.set(entry.asset, current + BigInt(entry.amount));
        }
      }

      // Send to script address with datum
      const assets: Array<{ unit: string; quantity: string }> = [];
      assetTotals.forEach((quantity, unit) => {
        assets.push({ unit, quantity: quantity.toString() });
      });

      if (totalLovelace > 0) {
        tx.sendLovelace(
          { address: scriptAddress, datum: { value: datum } },
          totalLovelace.toString()
        );
      }

      if (assets.length > 0) {
        tx.sendAssets(
          { address: scriptAddress, datum: { value: datum } },
          assets
        );
      }

      const unsignedTx = await tx.build();
      return unsignedTx;
    } catch (error) {
      console.error('Error building payroll transaction:', error);
      throw new Error('Failed to build payroll transaction');
    }
  }

  /**
   * Build treasury transaction
   */
  async buildTreasuryTx(
    signerAddress: Address,
    scriptAddress: Address,
    recipientAddress: Address,
    amount: string,
    asset: AssetId,
    redeemer: TreasuryRedeemer
  ): Promise<string> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const tx = new Transaction({ initiator: this.provider });
      
      // Get script UTxOs
      const utxos = await this.getScriptUTxOs(scriptAddress);
      if (utxos.length === 0) {
        throw new Error('No UTxOs found at treasury address');
      }

      // Use first UTxO (in production, select appropriate UTxO)
      const utxo = utxos[0];

      // Spend from script with redeemer
      tx.redeemValue({
        value: utxo,
        script: {
          version: 'V2',
          code: '', // Script code should be loaded from plutus.json
        },
        redeemer: { data: redeemer },
      });

      // Send to recipient
      if (asset === 'lovelace') {
        tx.sendLovelace(recipientAddress, amount);
      } else {
        tx.sendAssets(recipientAddress, [{ unit: asset, quantity: amount }]);
      }

      const unsignedTx = await tx.build();
      return unsignedTx;
    } catch (error) {
      console.error('Error building treasury transaction:', error);
      throw new Error('Failed to build treasury transaction');
    }
  }

  /**
   * Submit a signed transaction
   */
  async submitTx(signedTx: string): Promise<string> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const txHash = await this.provider.submitTx(signedTx);
      return txHash;
    } catch (error) {
      console.error('Error submitting transaction:', error);
      throw new Error('Failed to submit transaction');
    }
  }

  /**
   * Get transaction details
   */
  async getTxDetails(txHash: string): Promise<any> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const tx = await this.provider.fetchTxInfo(txHash);
      return tx;
    } catch (error) {
      console.error('Error fetching transaction details:', error);
      throw new Error(`Failed to fetch transaction details for ${txHash}`);
    }
  }

  /**
   * Get current block height
   */
  async getBlockHeight(): Promise<number> {
    if (!this.provider) {
      throw new Error('Cardano service not initialized');
    }

    try {
      const latestBlock = await this.provider.fetchLatestBlock();
      return latestBlock.block_height || 0;
    } catch (error) {
      console.error('Error fetching block height:', error);
      return 0;
    }
  }

  /**
   * Estimate transaction fee
   */
  async estimatePaymentFee(
    senderAddress: Address,
    recipientAddress: Address,
    amount: string,
    asset: AssetId = 'lovelace'
  ): Promise<{ feeLovelace: bigint; feeAda: string }> {
    try {
      // Build transaction to estimate fee
      const unsignedTx = await this.buildPaymentTx(senderAddress, recipientAddress, amount, asset);
      
      // Mesh SDK includes fee in the transaction
      // For now, return a reasonable estimate
      const feeLovelace = BigInt(200000); // ~0.2 ADA typical fee
      const feeAda = this.lovelaceToAda(feeLovelace);

      return { feeLovelace, feeAda };
    } catch (error) {
      console.error('Error estimating fee:', error);
      // Return default estimate
      const feeLovelace = BigInt(200000);
      return { feeLovelace, feeAda: this.lovelaceToAda(feeLovelace) };
    }
  }

  /**
   * Estimate fee for a transaction
   */
  async estimateFee(unsignedTx: string): Promise<bigint> {
    // Mesh SDK includes fee calculation
    // Return reasonable estimate
    return BigInt(200000);
  }

  /**
   * Convert lovelace to ADA
   */
  lovelaceToAda(lovelace: bigint): string {
    const ada = Number(lovelace) / 1_000_000;
    return ada.toFixed(6);
  }

  /**
   * Convert ADA to lovelace
   */
  adaToLovelace(ada: number): bigint {
    return BigInt(Math.floor(ada * 1_000_000));
  }

  /**
   * Calculate transaction size estimate
   */
  calculateTxSize(inputs: number, outputs: number, hasScript: boolean): number {
    const baseSize = 200;
    const inputSize = 180;
    const outputSize = 50;
    const scriptOverhead = hasScript ? 1000 : 0;

    return baseSize + inputs * inputSize + outputs * outputSize + scriptOverhead;
  }
}

// Export singleton instance
export const cardanoService = new CardanoService();
