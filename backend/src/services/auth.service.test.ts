import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { authService } from './auth.service';
import { connectRedis, disconnectRedis } from '../cache';

describe('AuthService', () => {
  beforeAll(async () => {
    await connectRedis();
  });

  afterAll(async () => {
    await disconnectRedis();
  });

  describe('generateChallenge', () => {
    it('should generate a challenge with expiration', async () => {
      const walletAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
      
      const result = await authService.generateChallenge(walletAddress);
      
      expect(result.challenge).toBeDefined();
      expect(result.challenge).toContain('CardanoPay Authentication');
      expect(result.challenge).toContain(walletAddress);
      expect(result.expiresAt).toBeInstanceOf(Date);
      expect(result.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });
  });

  describe('issueTokens', () => {
    it('should issue access and refresh tokens', async () => {
      const walletAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
      
      const tokens = await authService.issueTokens(walletAddress);
      
      expect(tokens.accessToken).toBeDefined();
      expect(tokens.refreshToken).toBeDefined();
      expect(typeof tokens.accessToken).toBe('string');
      expect(typeof tokens.refreshToken).toBe('string');
    });
  });

  describe('validateToken', () => {
    it('should validate a valid token', async () => {
      const walletAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
      
      const tokens = await authService.issueTokens(walletAddress);
      const payload = await authService.validateToken(tokens.accessToken);
      
      expect(payload).toBeDefined();
      expect(payload?.walletAddress).toBe(walletAddress);
      expect(payload?.userId).toBeDefined();
    });

    it('should return null for invalid token', async () => {
      const payload = await authService.validateToken('invalid-token');
      
      expect(payload).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('should refresh access token with valid refresh token', async () => {
      const walletAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
      
      const tokens = await authService.issueTokens(walletAddress);
      const result = await authService.refreshToken(tokens.refreshToken);
      
      expect(result.accessToken).toBeDefined();
      expect(typeof result.accessToken).toBe('string');
    });

    it('should throw error for invalid refresh token', async () => {
      await expect(authService.refreshToken('invalid-token')).rejects.toThrow();
    });
  });

  describe('revokeToken', () => {
    it('should revoke refresh token', async () => {
      const walletAddress = 'addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp';
      
      const tokens = await authService.issueTokens(walletAddress);
      await authService.revokeToken(tokens.refreshToken);
      
      // Should fail after revocation
      await expect(authService.refreshToken(tokens.refreshToken)).rejects.toThrow();
    });
  });
});
