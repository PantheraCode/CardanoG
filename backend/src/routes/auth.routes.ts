import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authService } from '../services';
import { authMiddleware, auditMiddleware } from '../middleware';

const router = Router();

// Validation schemas
const challengeSchema = z.object({
  walletAddress: z.string().min(1, 'Wallet address is required'),
});

const verifySchema = z.object({
  walletAddress: z.string().min(1, 'Wallet address is required'),
  signature: z.string().min(64, 'Invalid signature format'),
  challenge: z.string().min(1, 'Challenge is required'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

/**
 * @openapi
 * /api/auth/challenge:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Generate authentication challenge
 *     description: Generates a random challenge string that must be signed by the user's wallet for authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - walletAddress
 *             properties:
 *               walletAddress:
 *                 $ref: '#/components/schemas/Address'
 *           example:
 *             walletAddress: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *     responses:
 *       200:
 *         description: Challenge generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 challenge:
 *                   type: string
 *                   example: "Sign this message to authenticate: 1234567890abcdef"
 *                 expiresAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *       400:
 *         description: Invalid wallet address
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/challenge', async (req: Request, res: Response): Promise<void> => {
  try {
    const { walletAddress } = challengeSchema.parse(req.body);

    const challenge = await authService.generateChallenge(walletAddress);

    res.json({
      challenge: challenge.challenge,
      expiresAt: challenge.expiresAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    console.error('Challenge generation error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to generate challenge',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @openapi
 * /api/auth/verify:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Verify wallet signature and issue tokens
 *     description: Verifies the wallet signature against the challenge and issues JWT access and refresh tokens
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - walletAddress
 *               - signature
 *               - challenge
 *             properties:
 *               walletAddress:
 *                 $ref: '#/components/schemas/Address'
 *               signature:
 *                 type: string
 *                 minLength: 64
 *                 example: "84582aa201276761646472657373581de1c3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991a166686173686564f458203132333435363738393061626364656658401234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
 *               challenge:
 *                 type: string
 *                 example: "Sign this message to authenticate: 1234567890abcdef"
 *           example:
 *             walletAddress: addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
 *             signature: "84582aa201276761646472657373581de1c3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991a166686173686564f458203132333435363738393061626364656658401234567890abcdef"
 *             challenge: "Sign this message to authenticate: 1234567890abcdef"
 *     responses:
 *       200:
 *         description: Authentication successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 refreshToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 expiresIn:
 *                   type: number
 *                   example: 900
 *                   description: Access token expiration in seconds
 *       401:
 *         description: Invalid signature
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/verify',
  auditMiddleware('AUTH_VERIFY', 'authentication'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { walletAddress, signature, challenge } = verifySchema.parse(req.body);

      // Verify signature
      const isValid = await authService.verifySignature(
        walletAddress,
        signature,
        challenge
      );

      if (!isValid) {
        res.status(401).json({
          error: {
            code: 'INVALID_SIGNATURE',
            message: 'Signature verification failed',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      // Issue tokens
      const tokens = await authService.issueTokens(walletAddress);

      res.json({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: 900, // 15 minutes in seconds
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request data',
            details: error.errors,
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }

      console.error('Signature verification error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to verify signature',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Refresh access token
 *     description: Issues a new access token using a valid refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 expiresIn:
 *                   type: number
 *                   example: 900
 *       401:
 *         description: Invalid or expired refresh token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);

    const result = await authService.refreshToken(refreshToken);

    res.json({
      accessToken: result.accessToken,
      expiresIn: 900, // 15 minutes in seconds
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    if (error instanceof Error && error.message.includes('Invalid refresh token')) {
      res.status(401).json({
        error: {
          code: 'INVALID_REFRESH_TOKEN',
          message: error.message,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    console.error('Token refresh error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to refresh token',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Logout user
 *     description: Revokes the refresh token and logs out the user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Logged out successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Logged out successfully"
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/logout',
  authMiddleware,
  auditMiddleware('AUTH_LOGOUT', 'authentication'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const refreshToken = req.body.refreshToken;

      if (refreshToken) {
        await authService.revokeToken(refreshToken);
      }

      res.json({
        message: 'Logged out successfully',
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to logout',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get current user
 *     description: Returns information about the currently authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 userId:
 *                   type: string
 *                   format: uuid
 *                   example: "123e4567-e89b-12d3-a456-426614174000"
 *                 walletAddress:
 *                   $ref: '#/components/schemas/Address'
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/me', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authenticated',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    res.json({
      userId: req.user.userId,
      walletAddress: req.user.walletAddress,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get user info',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
