import { apiClient } from './api-client';

export interface ChallengeResponse {
  challenge: string;
  expiresAt: string;
}

export interface VerifyResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    walletAddress: string;
    role: string;
  };
}

export interface RefreshResponse {
  accessToken: string;
}

export const authService = {
  /**
   * Request a challenge message from the backend for wallet signature
   */
  async getChallenge(walletAddress: string): Promise<ChallengeResponse> {
    return apiClient.post<ChallengeResponse>('/api/auth/challenge', { walletAddress });
  },

  /**
   * Verify the signed challenge and get JWT tokens
   */
  async verifySignature(
    walletAddress: string,
    signature: string,
    key: string,
    challenge: string
  ): Promise<VerifyResponse> {
    return apiClient.post<VerifyResponse>('/api/auth/verify', {
      walletAddress,
      signature,
      key,
      challenge,
    });
  },

  /**
   * Refresh the access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<RefreshResponse> {
    return apiClient.post<RefreshResponse>('/api/auth/refresh', { refreshToken });
  },

  /**
   * Logout and revoke tokens
   */
  async logout(token: string): Promise<void> {
    return apiClient.post<void>('/api/auth/logout', {}, token);
  },
};
