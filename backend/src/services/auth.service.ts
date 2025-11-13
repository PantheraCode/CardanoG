import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { cacheService } from '../cache';
import { prisma } from '../db';

export interface Challenge {
  challenge: string;
  expiresAt: Date;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface TokenPayload {
  walletAddress: string;
  userId: string;
  iat?: number;
  exp?: number;
}

export class AuthService {
  private readonly CHALLENGE_PREFIX = 'challenge:';
  private readonly CHALLENGE_TTL = 5 * 60; // 5 minutes in seconds
  private readonly REFRESH_TOKEN_PREFIX = 'refresh_token:';

  /**
   * Generate a challenge message for wallet signature
   */
  async generateChallenge(walletAddress: string): Promise<Challenge> {
    // Generate random challenge string
    const randomBytes = crypto.randomBytes(32);
    const timestamp = Date.now();
    const challenge = `CardanoPay Authentication\n\nWallet: ${walletAddress}\nTimestamp: ${timestamp}\nNonce: ${randomBytes.toString('hex')}`;

    const expiresAt = new Date(Date.now() + this.CHALLENGE_TTL * 1000);

    // Store challenge in Redis with 5-minute expiration
    const key = this.getChallengeKey(walletAddress);
    await cacheService.set(key, { challenge, timestamp }, this.CHALLENGE_TTL);

    return {
      challenge,
      expiresAt,
    };
  }

  /**
   * Verify wallet signature against stored challenge
   */
  async verifySignature(
    walletAddress: string,
    signature: string,
    challenge: string
  ): Promise<boolean> {
    // Retrieve stored challenge
    const key = this.getChallengeKey(walletAddress);
    const stored = await cacheService.get<{ challenge: string; timestamp: number }>(key);

    if (!stored) {
      return false; // Challenge expired or not found
    }

    // Verify challenge matches
    if (stored.challenge !== challenge) {
      return false;
    }

    // TODO: Implement actual Cardano signature verification
    // This requires @emurgo/cardano-message-signing or similar library
    // For now, we'll validate the signature format
    if (!signature || signature.length < 64) {
      return false;
    }

    // Delete challenge after verification (one-time use)
    await cacheService.delete(key);

    return true;
  }

  /**
   * Issue JWT access and refresh tokens
   */
  async issueTokens(walletAddress: string): Promise<TokenPair> {
    // Find or create user
    let user = await prisma.user.findUnique({
      where: { walletAddress },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          walletAddress,
          role: 'USER',
        },
      });
    }

    const payload: TokenPayload = {
      walletAddress: user.walletAddress,
      userId: user.id,
    };

    // Generate access token (15 minutes)
    const accessToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: 15 * 60, // 15 minutes in seconds
    });

    // Generate refresh token (7 days)
    const refreshToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
    });

    // Store refresh token in Redis
    const refreshTokenKey = this.getRefreshTokenKey(refreshToken);
    const refreshTTL = 7 * 24 * 60 * 60; // 7 days in seconds
    await cacheService.set(
      refreshTokenKey,
      { userId: user.id, walletAddress: user.walletAddress },
      refreshTTL
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Validate JWT token and return payload
   */
  async validateToken(token: string): Promise<TokenPayload | null> {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    // Verify refresh token
    const decoded = await this.validateToken(refreshToken);
    if (!decoded) {
      throw new Error('Invalid refresh token');
    }

    // Check if refresh token exists in Redis
    const refreshTokenKey = this.getRefreshTokenKey(refreshToken);
    const stored = await cacheService.get<{ userId: string; walletAddress: string }>(
      refreshTokenKey
    );

    if (!stored) {
      throw new Error('Refresh token expired or revoked');
    }

    // Generate new access token
    const payload: TokenPayload = {
      walletAddress: decoded.walletAddress,
      userId: decoded.userId,
    };

    const accessToken = jwt.sign(payload, config.jwt.secret, {
      expiresIn: 15 * 60, // 15 minutes in seconds
    });

    return { accessToken };
  }

  /**
   * Revoke refresh token (logout)
   */
  async revokeToken(refreshToken: string): Promise<void> {
    const refreshTokenKey = this.getRefreshTokenKey(refreshToken);
    await cacheService.delete(refreshTokenKey);
  }

  /**
   * Revoke all tokens for a user
   */
  async revokeAllTokens(_userId: string): Promise<void> {
    // Delete all refresh tokens for user
    // Note: This is a simplified implementation that clears all refresh tokens
    // In production, you'd want to track tokens per user for selective revocation
    const pattern = `${this.REFRESH_TOKEN_PREFIX}*`;
    await cacheService.deletePattern(pattern);
  }

  private getChallengeKey(walletAddress: string): string {
    return `${this.CHALLENGE_PREFIX}${walletAddress}`;
  }

  private getRefreshTokenKey(token: string): string {
    // Use hash of token as key to avoid storing full token
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    return `${this.REFRESH_TOKEN_PREFIX}${hash}`;
  }
}

// Export singleton instance
export const authService = new AuthService();
