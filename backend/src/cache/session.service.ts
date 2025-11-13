import { redisClient } from './redis';

export interface Session {
  userId: string;
  walletAddress: string;
  createdAt: string;
  expiresAt: string;
  metadata?: Record<string, any>;
}

export class SessionService {
  private readonly SESSION_PREFIX = 'session:';
  private readonly USER_SESSIONS_PREFIX = 'user_sessions:';
  private readonly DEFAULT_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

  /**
   * Create a new session
   */
  async create(
    sessionId: string,
    userId: string,
    walletAddress: string,
    ttl: number = this.DEFAULT_TTL,
    metadata?: Record<string, any>
  ): Promise<void> {
    const session: Session = {
      userId,
      walletAddress,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + ttl * 1000).toISOString(),
      metadata,
    };

    const sessionKey = this.getSessionKey(sessionId);
    const userSessionsKey = this.getUserSessionsKey(userId);

    try {
      // Store session data
      await redisClient.setEx(sessionKey, ttl, JSON.stringify(session));

      // Add session to user's session set
      await redisClient.sAdd(userSessionsKey, sessionId);
      await redisClient.expire(userSessionsKey, ttl);
    } catch (error) {
      console.error('Session create error:', error);
      throw error;
    }
  }

  /**
   * Get session by ID
   */
  async get(sessionId: string): Promise<Session | null> {
    try {
      const sessionKey = this.getSessionKey(sessionId);
      const data = await redisClient.get(sessionKey);
      
      if (!data) return null;
      
      return JSON.parse(data) as Session;
    } catch (error) {
      console.error('Session get error:', error);
      return null;
    }
  }

  /**
   * Delete a session
   */
  async delete(sessionId: string): Promise<void> {
    try {
      const session = await this.get(sessionId);
      if (!session) return;

      const sessionKey = this.getSessionKey(sessionId);
      const userSessionsKey = this.getUserSessionsKey(session.userId);

      // Remove session data
      await redisClient.del(sessionKey);

      // Remove from user's session set
      await redisClient.sRem(userSessionsKey, sessionId);
    } catch (error) {
      console.error('Session delete error:', error);
    }
  }

  /**
   * Delete all sessions for a user
   */
  async deleteAllForUser(userId: string): Promise<void> {
    try {
      const userSessionsKey = this.getUserSessionsKey(userId);
      const sessionIds = await redisClient.sMembers(userSessionsKey);

      if (sessionIds.length === 0) return;

      // Delete all session keys
      const sessionKeys = sessionIds.map((id) => this.getSessionKey(id));
      await redisClient.del([...sessionKeys, userSessionsKey]);
    } catch (error) {
      console.error('Session deleteAllForUser error:', error);
    }
  }

  /**
   * Refresh session TTL
   */
  async refresh(sessionId: string, ttl: number = this.DEFAULT_TTL): Promise<boolean> {
    try {
      const session = await this.get(sessionId);
      if (!session) return false;

      const sessionKey = this.getSessionKey(sessionId);
      const userSessionsKey = this.getUserSessionsKey(session.userId);

      // Update expiration
      session.expiresAt = new Date(Date.now() + ttl * 1000).toISOString();
      
      await redisClient.setEx(sessionKey, ttl, JSON.stringify(session));
      await redisClient.expire(userSessionsKey, ttl);

      return true;
    } catch (error) {
      console.error('Session refresh error:', error);
      return false;
    }
  }

  /**
   * Get all active sessions for a user
   */
  async getAllForUser(userId: string): Promise<string[]> {
    try {
      const userSessionsKey = this.getUserSessionsKey(userId);
      return await redisClient.sMembers(userSessionsKey);
    } catch (error) {
      console.error('Session getAllForUser error:', error);
      return [];
    }
  }

  /**
   * Check if session exists and is valid
   */
  async exists(sessionId: string): Promise<boolean> {
    try {
      const sessionKey = this.getSessionKey(sessionId);
      const result = await redisClient.exists(sessionKey);
      return result === 1;
    } catch (error) {
      console.error('Session exists error:', error);
      return false;
    }
  }

  private getSessionKey(sessionId: string): string {
    return `${this.SESSION_PREFIX}${sessionId}`;
  }

  private getUserSessionsKey(userId: string): string {
    return `${this.USER_SESSIONS_PREFIX}${userId}`;
  }
}

// Export singleton instance
export const sessionService = new SessionService();
