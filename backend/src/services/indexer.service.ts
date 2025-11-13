import { BlockFrostAPI } from '@blockfrost/blockfrost-js';
import { config } from '../config';
import { cacheService } from '../cache/cache.service';
import { prisma } from '../db/prisma';
import { TxType, TxStatus, Prisma } from '@prisma/client';
import { EventEmitter } from 'events';

/**
 * Transaction details from Blockfrost
 */
interface BlockfrostTx {
  hash: string;
  block: string;
  block_height: number;
  block_time: number;
  slot: number;
  index: number;
  output_amount: Array<{ unit: string; quantity: string }>;
  fees: string;
  deposit: string;
  size: number;
  invalid_before: string | null;
  invalid_hereafter: string | null;
  utxo_count: number;
  withdrawal_count: number;
  mir_cert_count: number;
  delegation_count: number;
  stake_cert_count: number;
  pool_update_count: number;
  pool_retire_count: number;
  asset_mint_or_burn_count: number;
  redeemer_count: number;
  valid_contract: boolean;
}

/**
 * Transaction Indexer Service
 * Monitors blockchain for new transactions and updates database
 */
export class IndexerService extends EventEmitter {
  private blockfrost: BlockFrostAPI;
  private isRunning: boolean = false;
  private pollInterval: NodeJS.Timeout | null = null;
  private readonly POLL_INTERVAL_MS = 20000; // 20 seconds
  private readonly LAST_SYNCED_BLOCK_KEY = 'indexer:last_synced_block';
  private readonly STABLE_BLOCK_DEPTH = 10; // Consider blocks stable after 10 confirmations
  
  // Contract addresses to monitor (will be populated from database/config)
  private contractAddresses: Set<string> = new Set();

  constructor() {
    super();
    
    // Initialize Blockfrost client
    this.blockfrost = new BlockFrostAPI({
      projectId: config.cardano.blockfrost.apiKey,
      network: config.cardano.blockfrost.network,
    });
  }

  /**
   * Start the indexer service
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('⚠️ Indexer already running');
      return;
    }

    console.log('🚀 Starting transaction indexer...');
    
    try {
      // Load contract addresses from database
      await this.loadContractAddresses();
      
      // Perform initial sync
      await this.syncFromLastBlock();
      
      // Start polling loop
      this.isRunning = true;
      this.pollInterval = setInterval(() => {
        this.monitorNewBlocks().catch((error) => {
          console.error('❌ Error in monitoring loop:', error);
          this.emit('error', error);
        });
      }, this.POLL_INTERVAL_MS);
      
      console.log('✅ Transaction indexer started');
      this.emit('started');
    } catch (error) {
      console.error('❌ Failed to start indexer:', error);
      throw error;
    }
  }

  /**
   * Stop the indexer service
   */
  async stop(): Promise<void> {
    if (!this.isRunning) {
      console.log('⚠️ Indexer not running');
      return;
    }

    console.log('🛑 Stopping transaction indexer...');
    
    this.isRunning = false;
    
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    
    console.log('✅ Transaction indexer stopped');
    this.emit('stopped');
  }

  /**
   * Load contract addresses from database
   */
  private async loadContractAddresses(): Promise<void> {
    try {
      // Load treasury addresses
      const treasuries = await prisma.treasury.findMany({
        select: { scriptAddress: true },
      });
      
      treasuries.forEach((treasury: { scriptAddress: string }) => {
        this.contractAddresses.add(treasury.scriptAddress);
      });
      
      console.log(`📋 Loaded ${this.contractAddresses.size} contract addresses to monitor`);
    } catch (error) {
      console.error('❌ Failed to load contract addresses:', error);
      // Continue with empty set - addresses can be added later
    }
  }

  /**
   * Add a contract address to monitor
   */
  addContractAddress(address: string): void {
    this.contractAddresses.add(address);
    console.log(`➕ Added contract address to monitor: ${address}`);
  }

  /**
   * Remove a contract address from monitoring
   */
  removeContractAddress(address: string): void {
    this.contractAddresses.delete(address);
    console.log(`➖ Removed contract address from monitoring: ${address}`);
  }

  /**
   * Get last synced block height from Redis
   */
  async getLastSyncedBlock(): Promise<number> {
    const cached = await cacheService.get<number>(this.LAST_SYNCED_BLOCK_KEY);
    
    if (cached !== null) {
      return cached;
    }
    
    // If no cached value, get the latest block and start from there
    try {
      const latestBlock = await this.blockfrost.blocksLatest();
      const startBlock = latestBlock.height ? latestBlock.height - 1 : 0;
      await this.setLastSyncedBlock(startBlock);
      return startBlock;
    } catch (error) {
      console.error('❌ Failed to get latest block:', error);
      return 0;
    }
  }

  /**
   * Set last synced block height in Redis
   */
  private async setLastSyncedBlock(blockHeight: number): Promise<void> {
    await cacheService.set(this.LAST_SYNCED_BLOCK_KEY, blockHeight);
  }

  /**
   * Sync from last synced block
   */
  async syncFromLastBlock(): Promise<void> {
    const lastSyncedBlock = await this.getLastSyncedBlock();
    console.log(`🔄 Syncing from block ${lastSyncedBlock}...`);
    
    try {
      const latestBlock = await this.blockfrost.blocksLatest();
      const currentBlock = latestBlock.height || 0;
      
      if (currentBlock <= lastSyncedBlock) {
        console.log('✅ Already synced to latest block');
        return;
      }
      
      // Sync blocks in batches to avoid overwhelming the system
      const batchSize = 10;
      for (let block = lastSyncedBlock + 1; block <= currentBlock; block += batchSize) {
        const endBlock = Math.min(block + batchSize - 1, currentBlock);
        await this.syncBlockRange(block, endBlock);
      }
      
      console.log(`✅ Synced to block ${currentBlock}`);
    } catch (error) {
      console.error('❌ Failed to sync from last block:', error);
      throw error;
    }
  }

  /**
   * Sync a range of blocks
   */
  async syncBlockRange(startBlock: number, endBlock: number): Promise<void> {
    console.log(`🔄 Syncing blocks ${startBlock} to ${endBlock}...`);
    
    for (let blockHeight = startBlock; blockHeight <= endBlock; blockHeight++) {
      try {
        await this.indexBlock(blockHeight);
        await this.setLastSyncedBlock(blockHeight);
      } catch (error) {
        console.error(`❌ Failed to index block ${blockHeight}:`, error);
        // Continue with next block instead of failing completely
      }
    }
  }

  /**
   * Monitor for new blocks
   */
  private async monitorNewBlocks(): Promise<void> {
    try {
      const lastSyncedBlock = await this.getLastSyncedBlock();
      const latestBlock = await this.blockfrost.blocksLatest();
      const currentBlock = latestBlock.height || 0;
      
      if (currentBlock <= lastSyncedBlock) {
        // No new blocks
        return;
      }
      
      console.log(`📦 New blocks detected: ${lastSyncedBlock + 1} to ${currentBlock}`);
      
      // Check for potential reorg
      await this.checkForReorg(lastSyncedBlock);
      
      // Index new blocks
      for (let block = lastSyncedBlock + 1; block <= currentBlock; block++) {
        await this.indexBlock(block);
        await this.setLastSyncedBlock(block);
      }
      
      this.emit('synced', { from: lastSyncedBlock + 1, to: currentBlock });
    } catch (error) {
      console.error('❌ Error monitoring new blocks:', error);
      throw error;
    }
  }

  /**
   * Index a single block
   */
  private async indexBlock(blockHeight: number): Promise<void> {
    try {
      const block = await this.blockfrost.blocks(blockHeight);
      
      if (!block || !block.tx_count || block.tx_count === 0) {
        // No transactions in this block
        return;
      }
      
      console.log(`🔍 Indexing block ${blockHeight} with ${block.tx_count} transactions`);
      
      // Store block hash for reorg detection
      await this.storeBlockHash(blockHeight, block.hash);
      
      // Get all transaction hashes in the block
      const txHashes = await this.blockfrost.blocksTxs(blockHeight);
      
      // Query contract addresses for new UTXOs
      for (const address of this.contractAddresses) {
        try {
          const utxos = await this.blockfrost.addressesUtxos(address);
          
          // Filter UTXOs from this block
          const blockUtxos = utxos.filter((utxo) => utxo.block === block.hash);
          
          if (blockUtxos.length > 0) {
            console.log(`📍 Found ${blockUtxos.length} UTXOs at ${address} in block ${blockHeight}`);
            
            // Process each UTXO
            for (const utxo of blockUtxos) {
              await this.indexTransaction(utxo.tx_hash);
            }
          }
        } catch (error) {
          console.error(`❌ Failed to query UTXOs for ${address}:`, error);
        }
      }
      
      // Also check for transactions involving monitored addresses
      for (const txHash of txHashes) {
        // Check if transaction already indexed
        const existing = await prisma.transaction.findUnique({
          where: { txHash },
        });
        
        if (!existing) {
          // Index new transaction
          await this.indexTransaction(txHash);
        }
      }
      
      this.emit('blockIndexed', { height: blockHeight, txCount: block.tx_count });
    } catch (error) {
      console.error(`❌ Failed to index block ${blockHeight}:`, error);
      throw error;
    }
  }

  /**
   * Index a single transaction
   */
  async indexTransaction(txHash: string): Promise<void> {
    try {
      console.log(`📝 Indexing transaction ${txHash}...`);
      
      // Check if already indexed
      const existing = await prisma.transaction.findUnique({
        where: { txHash },
      });
      
      if (existing && existing.status === TxStatus.CONFIRMED) {
        // Already confirmed, skip
        return;
      }
      
      // Fetch transaction details from Blockfrost
      const tx = await this.blockfrost.txs(txHash);
      
      if (!tx) {
        console.warn(`⚠️ Transaction ${txHash} not found`);
        return;
      }
      
      // Parse transaction
      const parsedTx = await this.parseTransaction(tx);
      
      if (!parsedTx) {
        // Not a relevant transaction
        return;
      }
      
      // Update database (will be implemented in sub-task 7.3)
      await this.updateTransactionInDatabase(parsedTx);
      
      console.log(`✅ Indexed transaction ${txHash}`);
      this.emit('transactionIndexed', { txHash, type: parsedTx.type });
    } catch (error) {
      console.error(`❌ Failed to index transaction ${txHash}:`, error);
      throw error;
    }
  }

  /**
   * Parse transaction and extract relevant information
   */
  private async parseTransaction(tx: BlockfrostTx): Promise<{
    txHash: string;
    type: TxType;
    status: TxStatus;
    amount: bigint;
    asset: string;
    from: string;
    to: string;
    metadata: any;
    blockHeight: number;
    blockTime: Date;
  } | null> {
    try {
      // Get transaction UTXOs (inputs and outputs)
      const utxos = await this.blockfrost.txsUtxos(tx.hash);
      
      if (!utxos || !utxos.inputs || !utxos.outputs) {
        return null;
      }
      
      // Determine transaction type based on addresses and metadata
      const txType = await this.determineTransactionType(utxos, tx);
      
      if (!txType) {
        // Not a relevant transaction type
        return null;
      }
      
      // Extract amount and asset
      const { amount, asset } = this.extractAmountAndAsset(utxos.outputs);
      
      // Extract from/to addresses
      const from = utxos.inputs[0]?.address || '';
      const to = utxos.outputs[0]?.address || '';
      
      // Parse metadata if present
      const metadata = await this.parseTransactionMetadata(tx.hash);
      
      return {
        txHash: tx.hash,
        type: txType,
        status: tx.valid_contract ? TxStatus.CONFIRMED : TxStatus.FAILED,
        amount,
        asset,
        from,
        to,
        metadata,
        blockHeight: tx.block_height,
        blockTime: new Date(tx.block_time * 1000),
      };
    } catch (error) {
      console.error(`❌ Failed to parse transaction ${tx.hash}:`, error);
      return null;
    }
  }

  /**
   * Determine transaction type based on addresses and patterns
   */
  private async determineTransactionType(
    utxos: { inputs: any[]; outputs: any[] },
    tx: BlockfrostTx
  ): Promise<TxType | null> {
    // Check if transaction involves contract addresses
    const involvesContract = [...utxos.inputs, ...utxos.outputs].some((utxo) =>
      this.contractAddresses.has(utxo.address)
    );
    
    if (!involvesContract) {
      // Check if it's a simple payment we're tracking
      // For now, we only index contract-related transactions
      return null;
    }
    
    // Check for redeemer (indicates script execution)
    if (tx.redeemer_count > 0) {
      // Transaction is spending from a script
      const redeemers = await this.blockfrost.txsRedeemers(tx.hash);
      
      if (redeemers && redeemers.length > 0) {
        // Determine type based on script address
        const scriptAddress = utxos.inputs.find((input) =>
          this.contractAddresses.has(input.address)
        )?.address;
        
        if (scriptAddress) {
          return await this.getContractType(scriptAddress);
        }
      }
    }
    
    // Check if transaction is locking funds to a script
    const lockingToScript = utxos.outputs.some((output) =>
      this.contractAddresses.has(output.address)
    );
    
    if (lockingToScript) {
      const scriptAddress = utxos.outputs.find((output) =>
        this.contractAddresses.has(output.address)
      )?.address;
      
      if (scriptAddress) {
        return await this.getContractType(scriptAddress);
      }
    }
    
    // Default to PAYMENT if we can't determine
    return TxType.PAYMENT;
  }

  /**
   * Get contract type based on script address
   */
  private async getContractType(scriptAddress: string): Promise<TxType> {
    // Check if it's a treasury address
    const treasury = await prisma.treasury.findUnique({
      where: { scriptAddress },
    });
    
    if (treasury) {
      return TxType.TREASURY;
    }
    
    // Check metadata or datum to determine if it's escrow or payroll
    // For now, default to PAYMENT
    // This will be enhanced when we have contract deployments
    return TxType.PAYMENT;
  }

  /**
   * Extract amount and asset from outputs
   */
  private extractAmountAndAsset(outputs: any[]): { amount: bigint; asset: string } {
    if (!outputs || outputs.length === 0) {
      return { amount: 0n, asset: 'lovelace' };
    }
    
    // Get the first output's amount
    const firstOutput = outputs[0];
    
    if (!firstOutput.amount || firstOutput.amount.length === 0) {
      return { amount: 0n, asset: 'lovelace' };
    }
    
    // Find the primary asset (non-lovelace if present, otherwise lovelace)
    const nonLovelaceAsset = firstOutput.amount.find(
      (a: any) => a.unit !== 'lovelace'
    );
    
    if (nonLovelaceAsset) {
      return {
        amount: BigInt(nonLovelaceAsset.quantity),
        asset: nonLovelaceAsset.unit,
      };
    }
    
    // Default to lovelace
    const lovelaceAmount = firstOutput.amount.find((a: any) => a.unit === 'lovelace');
    return {
      amount: BigInt(lovelaceAmount?.quantity || '0'),
      asset: 'lovelace',
    };
  }

  /**
   * Parse transaction metadata
   */
  private async parseTransactionMetadata(txHash: string): Promise<any> {
    try {
      const metadata = await this.blockfrost.txsMetadata(txHash);
      
      if (!metadata || metadata.length === 0) {
        return null;
      }
      
      // Convert metadata array to object
      const metadataObj: any = {};
      for (const item of metadata) {
        metadataObj[item.label] = item.json_metadata;
      }
      
      return metadataObj;
    } catch (error) {
      // Metadata not found or error - not critical
      return null;
    }
  }

  /**
   * Update transaction in database
   * Creates or updates transaction records atomically
   */
  private async updateTransactionInDatabase(parsedTx: {
    txHash: string;
    type: TxType;
    status: TxStatus;
    amount: bigint;
    asset: string;
    from: string;
    to: string;
    metadata: any;
    blockHeight: number;
    blockTime: Date;
  }): Promise<void> {
    try {
      console.log(`💾 Updating transaction ${parsedTx.txHash} in database...`);
      
      // Use transaction to ensure atomicity
      await prisma.$transaction(async (tx) => {
        // Upsert transaction record
        const transaction = await tx.transaction.upsert({
          where: { txHash: parsedTx.txHash },
          create: {
            txHash: parsedTx.txHash,
            type: parsedTx.type,
            status: parsedTx.status,
            amount: parsedTx.amount.toString(),
            asset: parsedTx.asset,
            from: parsedTx.from,
            to: parsedTx.to,
            metadata: parsedTx.metadata,
            blockHeight: parsedTx.blockHeight,
            blockTime: parsedTx.blockTime,
          },
          update: {
            status: parsedTx.status,
            blockHeight: parsedTx.blockHeight,
            blockTime: parsedTx.blockTime,
            metadata: parsedTx.metadata,
            updatedAt: new Date(),
          },
        });
        
        // Update related records based on transaction type
        await this.updateRelatedRecords(tx, transaction, parsedTx);
        
        // Emit event for webhook processing
        this.emit('transactionUpdated', {
          txHash: parsedTx.txHash,
          type: parsedTx.type,
          status: parsedTx.status,
        });
      });
      
      console.log(`✅ Updated transaction ${parsedTx.txHash} in database`);
    } catch (error) {
      console.error(`❌ Failed to update transaction ${parsedTx.txHash}:`, error);
      throw error;
    }
  }

  /**
   * Update related records based on transaction type
   */
  private async updateRelatedRecords(
    tx: Prisma.TransactionClient,
    _transaction: any,
    parsedTx: {
      txHash: string;
      type: TxType;
      status: TxStatus;
      amount: bigint;
      asset: string;
      from: string;
      to: string;
      metadata: any;
      blockHeight: number;
      blockTime: Date;
    }
  ): Promise<void> {
    // Update PayrollBatch if this is a payroll transaction
    if (parsedTx.type === TxType.PAYROLL) {
      await this.updatePayrollBatch(tx, parsedTx);
    }
    
    // Update Proposal if this is a treasury transaction
    if (parsedTx.type === TxType.TREASURY) {
      await this.updateTreasuryProposal(tx, parsedTx);
    }
    
    // Update escrow records if applicable
    if (parsedTx.type === TxType.ESCROW_LOCK || parsedTx.type === TxType.ESCROW_RELEASE) {
      await this.updateEscrowRecord(tx, parsedTx);
    }
  }

  /**
   * Update payroll batch status
   */
  private async updatePayrollBatch(tx: Prisma.TransactionClient, parsedTx: any): Promise<void> {
    try {
      // Find payroll batch by transaction hash
      const batch = await tx.payrollBatch.findFirst({
        where: { txHash: parsedTx.txHash },
      });
      
      if (!batch) {
        // Try to find by matching criteria (company address, amount, pending status)
        const matchingBatch = await tx.payrollBatch.findFirst({
          where: {
            status: 'SUBMITTED',
            totalAmount: parsedTx.amount.toString(),
          },
          orderBy: { createdAt: 'desc' },
        });
        
        if (matchingBatch) {
          // Update with transaction hash
          await tx.payrollBatch.update({
            where: { id: matchingBatch.id },
            data: {
              txHash: parsedTx.txHash,
              status: parsedTx.status === TxStatus.CONFIRMED ? 'CONFIRMED' : 'FAILED',
              updatedAt: new Date(),
            },
          });
          
          console.log(`✅ Updated payroll batch ${matchingBatch.id}`);
        }
      } else {
        // Update existing batch
        await tx.payrollBatch.update({
          where: { id: batch.id },
          data: {
            status: parsedTx.status === TxStatus.CONFIRMED ? 'CONFIRMED' : 'FAILED',
            updatedAt: new Date(),
          },
        });
        
        console.log(`✅ Updated payroll batch ${batch.id}`);
      }
    } catch (error) {
      console.error('Failed to update payroll batch:', error);
      // Don't throw - continue with other updates
    }
  }

  /**
   * Update treasury proposal status
   */
  private async updateTreasuryProposal(tx: Prisma.TransactionClient, parsedTx: any): Promise<void> {
    try {
      // Find proposal by transaction hash
      const proposal = await tx.proposal.findFirst({
        where: { txHash: parsedTx.txHash },
      });
      
      if (!proposal) {
        // Try to find by matching criteria (recipient, amount, approved status)
        const matchingProposal = await tx.proposal.findFirst({
          where: {
            status: 'APPROVED',
            recipient: parsedTx.to,
            amount: parsedTx.amount.toString(),
          },
          orderBy: { createdAt: 'desc' },
        });
        
        if (matchingProposal) {
          // Update with transaction hash
          await tx.proposal.update({
            where: { id: matchingProposal.id },
            data: {
              txHash: parsedTx.txHash,
              status: parsedTx.status === TxStatus.CONFIRMED ? 'EXECUTED' : 'REJECTED',
              updatedAt: new Date(),
            },
          });
          
          console.log(`✅ Updated treasury proposal ${matchingProposal.id}`);
        }
      } else {
        // Update existing proposal
        await tx.proposal.update({
          where: { id: proposal.id },
          data: {
            status: parsedTx.status === TxStatus.CONFIRMED ? 'EXECUTED' : 'REJECTED',
            updatedAt: new Date(),
          },
        });
        
        console.log(`✅ Updated treasury proposal ${proposal.id}`);
      }
    } catch (error) {
      console.error('Failed to update treasury proposal:', error);
      // Don't throw - continue with other updates
    }
  }

  /**
   * Update escrow record
   * Note: Escrow records will be tracked in Transaction table with metadata
   */
  private async updateEscrowRecord(_tx: Prisma.TransactionClient, parsedTx: any): Promise<void> {
    try {
      // For escrow, we primarily track in the Transaction table
      // Additional escrow-specific logic can be added here when needed
      console.log(`📝 Escrow transaction ${parsedTx.txHash} recorded`);
    } catch (error) {
      console.error('Failed to update escrow record:', error);
      // Don't throw - continue with other updates
    }
  }

  /**
   * Check for blockchain reorganization
   * Detects chain reorgs by monitoring block hashes
   */
  private async checkForReorg(lastSyncedBlock: number): Promise<void> {
    if (lastSyncedBlock === 0) {
      return; // Nothing to check
    }
    
    try {
      // Get the cached block hash for the last synced block
      const cachedBlockHash = await cacheService.get<string>(
        `indexer:block_hash:${lastSyncedBlock}`
      );
      
      if (!cachedBlockHash) {
        // No cached hash, store current one
        const block = await this.blockfrost.blocks(lastSyncedBlock);
        if (block) {
          await cacheService.set(
            `indexer:block_hash:${lastSyncedBlock}`,
            block.hash,
            86400 // 24 hours TTL
          );
        }
        return;
      }
      
      // Fetch current block hash from blockchain
      const currentBlock = await this.blockfrost.blocks(lastSyncedBlock);
      
      if (!currentBlock) {
        console.warn(`⚠️ Could not fetch block ${lastSyncedBlock}`);
        return;
      }
      
      // Compare hashes
      if (currentBlock.hash !== cachedBlockHash) {
        console.warn(`🔄 REORG DETECTED at block ${lastSyncedBlock}!`);
        console.warn(`  Cached hash: ${cachedBlockHash}`);
        console.warn(`  Current hash: ${currentBlock.hash}`);
        
        // Handle the reorganization
        await this.handleReorg(lastSyncedBlock);
      }
    } catch (error) {
      console.error('❌ Error checking for reorg:', error);
      // Don't throw - continue with normal operation
    }
  }

  /**
   * Handle blockchain reorganization
   * Rollback affected transactions and re-index from stable block
   */
  private async handleReorg(reorgBlock: number): Promise<void> {
    try {
      console.log(`🔄 Handling reorg at block ${reorgBlock}...`);
      
      // Find the last stable block (STABLE_BLOCK_DEPTH blocks before reorg)
      const stableBlock = Math.max(0, reorgBlock - this.STABLE_BLOCK_DEPTH);
      
      console.log(`📍 Rolling back to stable block ${stableBlock}`);
      
      // Rollback transactions from affected blocks
      await this.rollbackTransactions(stableBlock);
      
      // Clear cached block hashes for affected blocks
      for (let block = stableBlock; block <= reorgBlock; block++) {
        await cacheService.delete(`indexer:block_hash:${block}`);
      }
      
      // Update last synced block to stable block
      await this.setLastSyncedBlock(stableBlock);
      
      // Re-index from stable block
      console.log(`🔄 Re-indexing from block ${stableBlock}...`);
      await this.syncFromLastBlock();
      
      console.log(`✅ Reorg handled successfully`);
      this.emit('reorgHandled', { reorgBlock, stableBlock });
    } catch (error) {
      console.error('❌ Failed to handle reorg:', error);
      this.emit('error', { type: 'reorg', error });
      throw error;
    }
  }

  /**
   * Rollback transactions from affected blocks
   */
  private async rollbackTransactions(fromBlock: number): Promise<void> {
    try {
      console.log(`🔙 Rolling back transactions from block ${fromBlock}...`);
      
      // Find all transactions at or after the affected block
      const affectedTxs = await prisma.transaction.findMany({
        where: {
          blockHeight: {
            gte: fromBlock,
          },
          status: TxStatus.CONFIRMED,
        },
      });
      
      if (affectedTxs.length === 0) {
        console.log('✅ No transactions to rollback');
        return;
      }
      
      console.log(`📝 Rolling back ${affectedTxs.length} transactions...`);
      
      // Use transaction to ensure atomicity
      await prisma.$transaction(async (tx) => {
        // Update transaction statuses to PENDING
        await tx.transaction.updateMany({
          where: {
            blockHeight: {
              gte: fromBlock,
            },
            status: TxStatus.CONFIRMED,
          },
          data: {
            status: TxStatus.PENDING,
            blockHeight: null,
            blockTime: null,
            updatedAt: new Date(),
          },
        });
        
        // Rollback related records
        for (const transaction of affectedTxs) {
          await this.rollbackRelatedRecords(tx, transaction);
        }
      });
      
      console.log(`✅ Rolled back ${affectedTxs.length} transactions`);
    } catch (error) {
      console.error('❌ Failed to rollback transactions:', error);
      throw error;
    }
  }

  /**
   * Rollback related records (payroll batches, proposals, etc.)
   */
  private async rollbackRelatedRecords(tx: Prisma.TransactionClient, transaction: any): Promise<void> {
    try {
      // Rollback payroll batches
      if (transaction.type === TxType.PAYROLL) {
        await tx.payrollBatch.updateMany({
          where: {
            txHash: transaction.txHash,
            status: 'CONFIRMED',
          },
          data: {
            status: 'SUBMITTED',
            updatedAt: new Date(),
          },
        });
      }
      
      // Rollback treasury proposals
      if (transaction.type === TxType.TREASURY) {
        await tx.proposal.updateMany({
          where: {
            txHash: transaction.txHash,
            status: 'EXECUTED',
          },
          data: {
            status: 'APPROVED',
            updatedAt: new Date(),
          },
        });
      }
    } catch (error) {
      console.error('Failed to rollback related records:', error);
      // Don't throw - continue with other rollbacks
    }
  }

  /**
   * Store block hash for reorg detection
   */
  private async storeBlockHash(blockHeight: number, blockHash: string): Promise<void> {
    await cacheService.set(
      `indexer:block_hash:${blockHeight}`,
      blockHash,
      86400 // 24 hours TTL
    );
  }

  /**
   * Get indexer status
   */
  getStatus(): {
    isRunning: boolean;
    lastSyncedBlock: number | null;
    contractAddressCount: number;
  } {
    return {
      isRunning: this.isRunning,
      lastSyncedBlock: null, // Will be fetched async
      contractAddressCount: this.contractAddresses.size,
    };
  }
}

// Export singleton instance
export const indexerService = new IndexerService();
