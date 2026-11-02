import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { AuthUser, UserRole } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'zimo-dev-secret-key-change-in-production-123456789';

// Augment Express Request type to include authenticated user and token
export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  token?: string;
}

/**
 * In-memory Token Revocation / Invalidation Store
 * Stores revoked JWT signatures or raw tokens until expiry.
 */
const revokedTokens = new Set<string>();

export function revokeToken(token: string): void {
  if (token) {
    revokedTokens.add(token.trim());
  }
}

export function isTokenRevoked(token: string): boolean {
  if (!token) return true;
  return revokedTokens.has(token.trim());
}

export function resetRevokedTokens(): void {
  revokedTokens.clear();
}

/**
 * Extracts session cookie value from incoming Request
 */
export function extractAuthCookie(req: Request): string | null {
  const cookieHeader = req.headers['cookie'];
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';').map((c) => c.trim());
  for (const c of cookies) {
    if (c.startsWith('zimo_auth_token=')) {
      return decodeURIComponent(c.substring('zimo_auth_token='.length));
    }
  }
  return null;
}

/**
 * Sign JWT token with 8 hours validity
 */
export function signAuthToken(user: AuthUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
}

/**
 * Verify JWT token
 */
export function verifyAuthToken(token: string): AuthUser | null {
  try {
    if (isTokenRevoked(token)) {
      return null;
    }
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Strict Server-Side Authentication Middleware
 * Enforces valid Bearer token or Secure HttpOnly session cookie on protected endpoints.
 * Returns HTTP 401 Unauthorized if missing, malformed, revoked, or expired.
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): any {
  let token: string | null = null;

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else {
    token = extractAuthCookie(req);
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Authentication token is required to access this resource.',
    });
  }

  if (isTokenRevoked(token)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Session has been logged out and invalidated. Please log in again.',
    });
  }

  const user = verifyAuthToken(token);

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid or expired authentication token. Please log in again.',
    });
  }

  req.user = user;
  req.token = token;
  return next();
}

/**
 * Strict Role-Based Access Control (RBAC) Middleware
 * Returns HTTP 403 Forbidden if user lacks the required role.
 */
export function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): any => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Forbidden: Access denied. Required role: [${allowedRoles.join(', ')}]. Your role: ${req.user.role}.`,
      });
    }

    return next();
  };
}

// Login Rate Limiter: Max 5 failed attempts per 15 minutes per IP and per Email account
interface LoginAttemptRecord {
  attempts: number;
  lockoutUntil?: number;
}
const loginAttemptsMap = new Map<string, LoginAttemptRecord>();
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

function checkSingleKeyRateLimit(key: string): { isLocked: boolean; remainingSeconds?: number } {
  const record = loginAttemptsMap.get(key);
  if (!record) return { isLocked: false };

  const now = Date.now();
  if (record.lockoutUntil && now < record.lockoutUntil) {
    const remainingSeconds = Math.ceil((record.lockoutUntil - now) / 1000);
    return { isLocked: true, remainingSeconds };
  }

  if (record.lockoutUntil && now >= record.lockoutUntil) {
    loginAttemptsMap.delete(key);
    return { isLocked: false };
  }

  return { isLocked: false };
}

export function checkLoginRateLimit(
  ip: string,
  email?: string
): { isLocked: boolean; remainingSeconds?: number } {
  const ipCheck = checkSingleKeyRateLimit(`ip:${ip}`);
  if (ipCheck.isLocked) return ipCheck;

  if (email) {
    const emailCheck = checkSingleKeyRateLimit(`email:${email.toLowerCase().trim()}`);
    if (emailCheck.isLocked) return emailCheck;
  }

  // Legacy fallback key without prefix
  const rawIpCheck = checkSingleKeyRateLimit(ip);
  if (rawIpCheck.isLocked) return rawIpCheck;

  return { isLocked: false };
}

export function recordFailedLogin(ip: string, email?: string): void {
  const now = Date.now();

  const keys = [`ip:${ip}`, ip];
  if (email) {
    keys.push(`email:${email.toLowerCase().trim()}`);
  }

  for (const key of keys) {
    const record = loginAttemptsMap.get(key) || { attempts: 0 };
    record.attempts += 1;
    if (record.attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      record.lockoutUntil = now + LOCKOUT_WINDOW_MS;
    }
    loginAttemptsMap.set(key, record);
  }
}

export function recordSuccessfulLogin(ip: string, email?: string): void {
  loginAttemptsMap.delete(`ip:${ip}`);
  loginAttemptsMap.delete(ip);
  if (email) {
    loginAttemptsMap.delete(`email:${email.toLowerCase().trim()}`);
  }
}

export function resetLoginRateLimits(): void {
  loginAttemptsMap.clear();
}
