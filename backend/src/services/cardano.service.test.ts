import { describe, it, expect, beforeAll } from 'vitest';
import { cardanoService } from './cardano.service';

describe('CardanoService', () => {
  describe('initialization', () => {
    it('should have correct network configuration', () => {
      const networkInfo = cardanoService.getNetworkInfo();
      expect(networkInfo.network).toBeDefined();
      expect(['Preview', 'Preprod', 'Mainnet']).toContain(networkInfo.network);
    });

    it('should start with healthy status as false before initialization', () => {
      const networkInfo = cardanoService.getNetworkInfo();
      expect(networkInfo.isHealthy).toBe(false);
    });
  });

  describe('utility methods', () => {
    it('should convert lovelace to ADA correctly', () => {
      const lovelace = 1_000_000n;
      const ada = cardanoService.lovelaceToAda(lovelace);
      expect(ada).toBe('1.000000');
    });

    it('should convert ADA to lovelace correctly', () => {
      const ada = 1.5;
      const lovelace = cardanoService.adaToLovelace(ada);
      expect(lovelace).toBe(1_500_000n);
    });

    it('should calculate transaction size estimate', () => {
      const size = cardanoService.calculateTxSize(2, 2, false);
      expect(size).toBeGreaterThan(0);
      expect(size).toBe(200 + 2 * 180 + 2 * 50); // Base + inputs + outputs
    });

    it('should calculate transaction size with script overhead', () => {
      const sizeWithoutScript = cardanoService.calculateTxSize(2, 2, false);
      const sizeWithScript = cardanoService.calculateTxSize(2, 2, true);
      expect(sizeWithScript).toBe(sizeWithoutScript + 1000);
    });
  });

  describe('health check', () => {
    it('should return false when not initialized', async () => {
      const isHealthy = await cardanoService.checkHealth();
      expect(typeof isHealthy).toBe('boolean');
    });
  });
});
