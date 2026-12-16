import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { apiRouter } from './routes/apiRoutes.js';
import { validateEnv } from './config/env.js';
import { centralizedErrorHandler } from './middleware/apiStandards.js';
import {
  CANONICAL_SITE_URL,
  LEGACY_ROUTE_REDIRECTS,
  buildDynamicSitemapXml,
  injectSeoIntoHtml,
  resolveCanonicalOrigin,
  resolveRouteSeoPayload,
} from './utils/seoRenderer.js';

dotenv.config();

// Validate critical environment configurations at startup
validateEnv();

const app = express();
app.set('trust proxy', true);
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const configuredOrigins = CLIENT_ORIGIN.split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Approved origins whitelist
const allowedOrigins = [
  ...configuredOrigins,
  'https://zimogroups.com',
  'https://www.zimogroups.com',
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://localhost:4174',
  'http://localhost:4175',
  'http://localhost:4180',
].filter(Boolean);

// Security Headers: Helmet with CSP, HSTS, Frameguard, and Referrer-Policy
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", ...allowedOrigins],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts:
      process.env.NODE_ENV === 'production'
        ? {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true,
          }
        : false,
    frameguard: { action: 'deny' },
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// Narrow CORS to strictly approved origins with credential support
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin (curl, mobile apps, server-to-server, tests)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Payload size limit (mitigates GHSA-mrhx-c7xc-m3w5 Zod memory exhaustion)
app.use(express.json({ limit: '100kb' }));

// Lightweight cookie parsing middleware
app.use((req: Request, _res: Response, next) => {
  const cookieHeader = req.headers['cookie'];
  if (cookieHeader) {
    (req as any).cookies = Object.fromEntries(
      cookieHeader.split(';').map((c) => {
        const [k, ...v] = c.trim().split('=');
        return [k, decodeURIComponent(v.join('='))];
      })
    );
  } else {
    (req as any).cookies = {};
  }
  next();
});

app.use(morgan('dev'));

// Canonical HTTPS + non-www -> www.zimogroups.com single-hop 301 redirect (no redirect loops)
app.use((req: Request, res: Response, next) => {
  if (process.env.NODE_ENV === 'test' || req.path.startsWith('/api')) {
    return next();
  }
  const rawHost = String(req.get('x-forwarded-host') || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .split(':')[0];
  const rawProto = String(req.get('x-forwarded-proto') || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (rawHost === 'zimogroups.com' || (rawHost === 'www.zimogroups.com' && rawProto === 'http')) {
    return res.redirect(301, `${CANONICAL_SITE_URL}${req.originalUrl}`);
  }
  next();
});

// Mount API routes
app.use('/api', apiRouter);

// Resolve static client build and public asset directories (cwd or relative to server/dist)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = fs.existsSync(path.resolve(process.cwd(), 'client/dist'))
  ? process.cwd()
  : path.resolve(__dirname, '../..');
const CLIENT_DIST = path.join(PROJECT_ROOT, 'client/dist');
const CLIENT_PUBLIC = path.join(PROJECT_ROOT, 'client/public');

// Serve robots.txt directly
app.get('/robots.txt', (_req: Request, res: Response) => {
  const file = fs.existsSync(path.join(CLIENT_DIST, 'robots.txt'))
    ? path.join(CLIENT_DIST, 'robots.txt')
    : path.join(CLIENT_PUBLIC, 'robots.txt');
  if (fs.existsSync(file)) {
    res.type('text/plain').sendFile(file);
  } else {
    res.type('text/plain').send('User-agent: *\nDisallow: /admin/\nDisallow: /hr/\nDisallow: /api/\n');
  }
});

// Serve dynamic sitemap.xml (includes canonical public pages + published properties & courses)
app.get('/sitemap.xml', (req: Request, res: Response) => {
  try {
    const reqHost = req.get('x-forwarded-host') || req.get('host');
    const reqProto = req.get('x-forwarded-proto') || req.protocol;
    const origin = resolveCanonicalOrigin(reqHost, reqProto);
    const sitemapOrigin = origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1') ? CANONICAL_SITE_URL : origin;
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.type('application/xml').send(buildDynamicSitemapXml(sitemapOrigin));
  } catch {
    const file = fs.existsSync(path.join(CLIENT_DIST, 'sitemap.xml'))
      ? path.join(CLIENT_DIST, 'sitemap.xml')
      : path.join(CLIENT_PUBLIC, 'sitemap.xml');
    if (fs.existsSync(file)) {
      return res.type('application/xml').sendFile(file);
    }
    return res.status(404).send('Sitemap not found');
  }
});

// Production Client-Side Routing Fallback (SPA fallback with 301 redirects, real 404s, & head SEO injection)
if (fs.existsSync(CLIENT_DIST)) {
  const STATIC_ASSET_EXT_REGEX =
    /\.(jpg|jpeg|png|svg|gif|webp|ico|css|js|mjs|map|woff2?|ttf|eot|pdf|json|xml|txt)$/i;

  app.use(
    express.static(CLIENT_DIST, {
      index: false,
      setHeaders: (res: Response, filePath: string) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        } else if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.get('*', (req: Request, res: Response, next) => {
    // Delegate /api requests to API 404 handler
    if (req.path.startsWith('/api')) {
      return next();
    }
    // Delegate missing static asset extensions to 404 instead of returning HTML
    if (STATIC_ASSET_EXT_REGEX.test(req.path)) {
      return next();
    }

    // 301 normalize trailing slash on non-root URLs
    if (req.path.length > 1 && req.path.endsWith('/')) {
      const normalized = req.path.replace(/\/+$/, '');
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect(301, `${normalized}${qs}`);
    }

    // 301 permanent redirects for legacy alias URLs (prevents duplicate soft-200 pages)
    const cleanPath = req.path.toLowerCase();
    if (LEGACY_ROUTE_REDIRECTS[cleanPath]) {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect(301, `${LEGACY_ROUTE_REDIRECTS[cleanPath]}${qs}`);
    }

    const indexPath = path.join(CLIENT_DIST, 'index.html');
    try {
      const rawHtml = fs.readFileSync(indexPath, 'utf8');
      const reqHost = req.get('x-forwarded-host') || req.get('host');
      const reqProto = req.get('x-forwarded-proto') || req.protocol;
      const origin = resolveCanonicalOrigin(reqHost, reqProto);
      const seoPayload = resolveRouteSeoPayload(req.path, origin);

      if (seoPayload.robots.includes('noindex')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      res.setHeader('Cache-Control', 'no-cache');
      const enrichedHtml = injectSeoIntoHtml(rawHtml, seoPayload);
      return res.status(seoPayload.status).type('text/html').send(enrichedHtml);
    } catch {
      return res.sendFile(indexPath);
    }
  });
}

// 404 handler for unmatched API routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Global centralized error handler
app.use(centralizedErrorHandler);

// Start listening if run directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[ZIMO GROUPS API] Server running on port ${PORT}`);
    console.log(`[ZIMO GROUPS API] Estate Service Restricted To: Viluppuram, Panruti, Cuddalore (TN)`);
  });
}

export default app;

