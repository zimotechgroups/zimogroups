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

dotenv.config();

// Validate critical environment configurations at startup
validateEnv();

const app = express();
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

// Serve sitemap.xml directly
app.get('/sitemap.xml', (_req: Request, res: Response) => {
  const file = fs.existsSync(path.join(CLIENT_DIST, 'sitemap.xml'))
    ? path.join(CLIENT_DIST, 'sitemap.xml')
    : path.join(CLIENT_PUBLIC, 'sitemap.xml');
  if (fs.existsSync(file)) {
    res.type('application/xml').sendFile(file);
  } else {
    res.status(404).send('Sitemap not found');
  }
});

// Production Client-Side Routing Fallback (SPA fallback)
if (fs.existsSync(CLIENT_DIST)) {
  const STATIC_ASSET_EXT_REGEX =
    /\.(jpg|jpeg|png|svg|gif|webp|ico|css|js|mjs|map|woff2?|ttf|eot|pdf|json|xml|txt)$/i;

  app.use(express.static(CLIENT_DIST));
  app.get('*', (req: Request, res: Response, next) => {
    // Delegate /api requests to API 404 handler
    if (req.path.startsWith('/api')) {
      return next();
    }
    // Delegate missing static asset extensions to 404 instead of returning HTML
    if (STATIC_ASSET_EXT_REGEX.test(req.path)) {
      return next();
    }
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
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

