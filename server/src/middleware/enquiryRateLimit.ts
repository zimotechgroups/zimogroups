import { Request, Response, NextFunction } from 'express';

export interface SubmissionRateLimitOptions {
  windowMs?: number;
  maxSubmissions?: number;
  maxTotalAttempts?: number;
  onlyCountSuccess?: boolean;
  errorMessage: string;
}

/**
 * Creates a reusable sliding-window rate limiter scoped by client IP, endpoint path,
 * and normalized User-Agent so isolated endpoints and device profiles do not collide.
 */
export function createSubmissionRateLimiter(options: SubmissionRateLimitOptions) {
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const maxSubmissions = options.maxSubmissions ?? 5;
  const maxTotalAttempts = options.maxTotalAttempts ?? 30;
  const onlyCountSuccess = options.onlyCountSuccess ?? false;
  const errorMessage = options.errorMessage;

  const acceptedHits = new Map<string, number[]>();
  const totalAttempts = new Map<string, number[]>();

  function getClientKey(req: Request): string {
    const forwarded =
      typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '';
    const ip = forwarded || req.ip || req.socket.remoteAddress || '127.0.0.1';
    const endpoint =
      `${req.baseUrl || ''}${req.path || ''}` || req.originalUrl.split('?')[0];
    const userAgent = String(req.headers['user-agent'] || 'unknown').slice(0, 120);
    return `${ip}::${endpoint}::${userAgent}`;
  }

  function pruneWindow(timestamps: number[], now: number): number[] {
    return timestamps.filter((t) => now - t < windowMs);
  }

  function middleware(req: Request, res: Response, next: NextFunction): any {
    const key = getClientKey(req);
    const now = Date.now();

    const activeAccepted = pruneWindow(acceptedHits.get(key) || [], now);
    acceptedHits.set(key, activeAccepted);

    const activeAttempts = pruneWindow(totalAttempts.get(key) || [], now);
    totalAttempts.set(key, activeAttempts);

    if (onlyCountSuccess) {
      if (activeAccepted.length >= maxSubmissions || activeAttempts.length >= maxTotalAttempts) {
        const oldest = (activeAccepted.length >= maxSubmissions ? activeAccepted : activeAttempts)[0] ?? now;
        return res.status(429).json({
          success: false,
          error: errorMessage,
          retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
        });
      }

      activeAttempts.push(now);

      const originalJson = res.json.bind(res);
      res.json = ((body: unknown) => {
        if (res.statusCode >= 200 && res.statusCode < 400) {
          const updated = pruneWindow(acceptedHits.get(key) || [], Date.now());
          updated.push(Date.now());
          acceptedHits.set(key, updated);
        }
        return originalJson(body);
      }) as Response['json'];

      return next();
    }

    if (activeAttempts.length >= maxSubmissions) {
      const oldest = activeAttempts[0] ?? now;
      return res.status(429).json({
        success: false,
        error: errorMessage,
        retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
      });
    }

    activeAttempts.push(now);
    return next();
  }

  function reset(): void {
    acceptedHits.clear();
    totalAttempts.clear();
  }

  return { middleware, reset };
}
