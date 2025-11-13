import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { IndexerService } from './indexer.service';

describe('IndexerService', () => {
  let indexerService: IndexerService;

  beforeEach(() => {
    indexerService = new IndexerService();
  });

  afterEach(async () => {
    if (indexerService) {
      await indexerService.stop();
    }
  });

  describe('initialization', () => {
    it('should create an instance', () => {
      expect(indexerService).toBeDefined();
      expect(indexerService).toBeInstanceOf(IndexerService);
    });

    it('should have correct initial status', () => {
      const status = indexerService.getStatus();
      expect(status.isRunning).toBe(false);
      expect(status.contractAddressCount).toBe(0);
    });
  });

  describe('contract address management', () => {
    it('should add contract address', () => {
      const address = 'addr1test123';
      indexerService.addContractAddress(address);
      
      const status = indexerService.getStatus();
      expect(status.contractAddressCount).toBe(1);
    });

    it('should remove contract address', () => {
      const address = 'addr1test123';
      indexerService.addContractAddress(address);
      indexerService.removeContractAddress(address);
      
      const status = indexerService.getStatus();
      expect(status.contractAddressCount).toBe(0);
    });

    it('should handle multiple addresses', () => {
      indexerService.addContractAddress('addr1');
      indexerService.addContractAddress('addr2');
      indexerService.addContractAddress('addr3');
      
      const status = indexerService.getStatus();
      expect(status.contractAddressCount).toBe(3);
    });
  });

  describe('event emission', () => {
    it('should emit started event', async () => {
      const startedHandler = vi.fn();
      indexerService.on('started', startedHandler);
      
      // Mock the necessary methods to prevent actual blockchain calls
      vi.spyOn(indexerService as any, 'loadContractAddresses').mockResolvedValue(undefined);
      vi.spyOn(indexerService as any, 'syncFromLastBlock').mockResolvedValue(undefined);
      
      await indexerService.start();
      
      expect(startedHandler).toHaveBeenCalled();
    });

    it('should emit stopped event', async () => {
      const stoppedHandler = vi.fn();
      indexerService.on('stopped', stoppedHandler);
      
      // Mock the necessary methods
      vi.spyOn(indexerService as any, 'loadContractAddresses').mockResolvedValue(undefined);
      vi.spyOn(indexerService as any, 'syncFromLastBlock').mockResolvedValue(undefined);
      
      await indexerService.start();
      await indexerService.stop();
      
      expect(stoppedHandler).toHaveBeenCalled();
    });
  });

  describe('status', () => {
    it('should return correct status when stopped', () => {
      const status = indexerService.getStatus();
      expect(status.isRunning).toBe(false);
    });

    it('should return correct status when running', async () => {
      // Mock the necessary methods
      vi.spyOn(indexerService as any, 'loadContractAddresses').mockResolvedValue(undefined);
      vi.spyOn(indexerService as any, 'syncFromLastBlock').mockResolvedValue(undefined);
      
      await indexerService.start();
      
      const status = indexerService.getStatus();
      expect(status.isRunning).toBe(true);
    });
  });
});
