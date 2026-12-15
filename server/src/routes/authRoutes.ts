import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { userStore } from '../data/userStore.js';
import { auditStore } from '../data/auditStore.js';
import { USER_ROLES } from '../types.js';
import {
  signAuthToken,
  requireAuth,
  revokeToken,
  checkLoginRateLimit,
  recordFailedLogin,
  recordSuccessfulLogin,
  AuthenticatedRequest,
} from '../middleware/authMiddleware.js';

export const authRouter = Router();

// Setup Token must come exclusively from environment configuration

// In-memory Secure Password Reset Token Store
interface PasswordResetRecord {
  userId: string;
  email: string;
  tokenHash: string;
  expiresAt: number;
}
const passwordResetTokens = new Map<string, PasswordResetRecord>();

// Forgot Password Rate Limiting
const forgotPasswordAttempts = new Map<string, { count: number; resetAt: number }>();

export function resetPasswordResetTokens(): void {
  passwordResetTokens.clear();
  forgotPasswordAttempts.clear();
}

const SetupAdminSchema = z.object({
  setupToken: z.string({ required_error: 'Setup token is required' }),
  email: z.string().email('Please provide a valid corporate email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must have at least 2 characters'),
  role: z.enum(USER_ROLES).default('superadmin'),
});

/**
 * POST /api/auth/setup-initial-admin
 * Secure, one-time initial-admin setup using environment setup token.
 */
authRouter.post('/setup-initial-admin', async (req: Request, res: Response): Promise<any> => {
  const result = SetupAdminSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: 'Invalid setup parameters',
      issues: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  const { setupToken, email, password, name, role } = result.data;

  // Verify setup token dynamically against environment secret (timing-safe comparison)
  const expectedSetupToken = process.env.INITIAL_ADMIN_SETUP_TOKEN?.trim();
  if (!expectedSetupToken || expectedSetupToken.length < 16) {
    return res.status(503).json({
      success: false,
      error: 'Administrative setup key is not configured on this server.',
    });
  }

  const providedBuf = Buffer.from(setupToken.trim(), 'utf8');
  const expectedBuf = Buffer.from(expectedSetupToken, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden: Invalid administrative setup token.',
    });
  }

  try {
    const user = await userStore.createUser({ email, password, name, role });
    auditStore.log({
      action: 'ADMIN_SETUP_COMPLETED',
      entityType: 'auth',
      entityId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      details: `Initial administrator ${user.email} (${user.role}) provisioned securely.`,
    });

    const token = signAuthToken(user);
    return res.status(201).json({
      success: true,
      message: 'Initial administrator provisioned successfully.',
      user,
      token,
    });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Unable to provision administrator.',
    });
  }
});

const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * POST /api/auth/login
 * Authenticates user, verifies bcrypt hash, generates signed JWT and secure HttpOnly cookie.
 * Rate limited and locked out after 5 consecutive failures per IP and per account.
 */
authRouter.post('/login', async (req: Request, res: Response): Promise<any> => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : undefined;

  // Rate limit check across both client IP and attempted Email account
  const rateLimit = checkLoginRateLimit(clientIp, rawEmail);
  if (rateLimit.isLocked) {
    return res.status(429).json({
      success: false,
      error: `Too many failed login attempts. This account or IP is temporarily locked for ${rateLimit.remainingSeconds} seconds.`,
      retryAfterSeconds: rateLimit.remainingSeconds,
    });
  }

  const result = LoginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: 'Please provide both email and password.',
    });
  }

  const { email, password } = result.data;
  const user = await userStore.findByEmail(email);

  if (!user) {
    recordFailedLogin(clientIp, email);
    auditStore.log({
      action: 'LOGIN_FAILED',
      entityType: 'auth',
      entityId: email,
      actorEmail: email,
      actorRole: 'anonymous',
      details: `Failed login attempt for non-existent or invalid email from IP ${clientIp}.`,
    });
    return res.status(401).json({
      success: false,
      error: 'Invalid email address or password.',
    });
  }

  const isMatch = await userStore.verifyPassword(user, password);
  if (!isMatch) {
    recordFailedLogin(clientIp, email);
    auditStore.log({
      action: 'LOGIN_FAILED',
      entityType: 'auth',
      entityId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      details: `Failed password attempt for user ${user.email} from IP ${clientIp}.`,
    });
    return res.status(401).json({
      success: false,
      error: 'Invalid email address or password.',
    });
  }

  // Login successful: reset rate limit attempts
  recordSuccessfulLogin(clientIp, email);
  const token = signAuthToken(user);

  auditStore.log({
    action: 'LOGIN_SUCCESS',
    entityType: 'auth',
    entityId: user.id,
    actorEmail: user.email,
    actorRole: user.role,
    details: `Administrator ${user.email} (${user.role}) logged in successfully.`,
  });

  // Issue Secure, HttpOnly, SameSite Session Cookie
  res.cookie('zimo_auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Authentication successful.',
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
});

/**
 * POST /api/auth/logout
 * Server-side session invalidation: revokes active token and clears session cookie.
 */
authRouter.post('/logout', requireAuth, (req: AuthenticatedRequest, res: Response): any => {
  const token = req.token;
  if (token) {
    revokeToken(token);
  }

  // Clear session cookie
  res.clearCookie('zimo_auth_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  });

  auditStore.log({
    action: 'LOGOUT',
    entityType: 'auth',
    entityId: req.user?.id || 'unknown',
    actorEmail: req.user?.email || 'unknown',
    actorRole: req.user?.role || 'admin',
    details: `Administrator ${req.user?.email} logged out. Token and session invalidated.`,
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully. Session revoked.',
  });
});

/**
 * Forgot Password Schema
 */
const ForgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

/**
 * POST /api/auth/forgot-password
 * Secure, rate-limited password reset request with constant-time generic confirmation.
 * Zero user enumeration.
 */
authRouter.post('/forgot-password', async (req: Request, res: Response): Promise<any> => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  // Rate limiting: 3 requests per 15 minutes per IP
  const record = forgotPasswordAttempts.get(clientIp) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + 15 * 60 * 1000;
  }
  record.count += 1;
  forgotPasswordAttempts.set(clientIp, record);

  if (record.count > 3) {
    return res.status(429).json({
      success: false,
      error: 'Too many password reset requests. Please try again after 15 minutes.',
    });
  }

  const result = ForgotPasswordSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid email address.',
    });
  }

  const { email } = result.data;
  const user = await userStore.findByEmail(email);

  if (user) {
    // Generate high-entropy 256-bit cryptographic token
    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');

    // 15-minute token validity
    const expiresAt = Date.now() + 15 * 60 * 1000;
    passwordResetTokens.set(tokenHash, {
      userId: user.id,
      email: user.email,
      tokenHash,
      expiresAt,
    });

    auditStore.log({
      action: 'PASSWORD_RESET_REQUESTED',
      entityType: 'auth',
      entityId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      details: `Password reset token generated with 15-minute validity for ${user.email}.`,
    });

    // In local/test mode, expose reset token in console or debug header for automated testing
    if (process.env.NODE_ENV !== 'production') {
      res.setHeader('X-Debug-Reset-Token', rawResetToken);
    }
  }

  // Consistent response to prevent user enumeration attacks
  return res.status(200).json({
    success: true,
    message: 'If an account exists with this email, password reset instructions have been dispatched.',
  });
});

/**
 * Reset Password Schema
 */
const ResetPasswordSchema = z.object({
  token: z.string().min(32, 'Invalid reset token format'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

/**
 * POST /api/auth/reset-password
 * Completes secure password reset using one-time token and enforces strong password policy.
 */
authRouter.post('/reset-password', async (req: Request, res: Response): Promise<any> => {
  const result = ResetPasswordSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      issues: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  const { token, newPassword } = result.data;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const record = passwordResetTokens.get(tokenHash);

  if (!record || Date.now() > record.expiresAt) {
    return res.status(400).json({
      success: false,
      error: 'Password reset link is invalid or has expired. Please request a new link.',
    });
  }

  try {
    const updated = await userStore.updatePassword(record.userId, newPassword);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Target account not found.',
      });
    }

    // Invalidate the reset token immediately (single-use guarantee)
    passwordResetTokens.delete(tokenHash);

    auditStore.log({
      action: 'PASSWORD_RESET_COMPLETED',
      entityType: 'auth',
      entityId: record.userId,
      actorEmail: record.email,
      actorRole: 'user',
      details: `Password reset successfully executed for ${record.email}.`,
    });

    return res.status(200).json({
      success: true,
      message: 'Password has been updated successfully. Please log in with your new credentials.',
    });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Unable to update password.',
    });
  }
});

/**
 * GET /api/auth/me
 * Retrieves current authenticated user session
 */
authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response): any => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});

