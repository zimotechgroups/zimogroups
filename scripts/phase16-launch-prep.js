import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function assert(condition, message, category = 'General') {
  if (!condition) {
    console.error(`  ✗ [${category}] FAIL: ${message}`);
    throw new Error(`[${category}] Assertion Failed: ${message}`);
  }
  console.log(`  ✓ [${category}] ${message}`);
}

async function runLaunchPrepAudit() {
  console.log('\n======================================================');
  console.log('   PHASE 16: LAUNCH PREPARATION & PRODUCTION AUDIT    ');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function test(fn, name) {
    try {
      fn();
      passed++;
    } catch (e) {
      console.error(`  ✗ FAIL: ${name} ->`, e.message);
      failed++;
    }
  }

  async function asyncTest(fn, name) {
    try {
      await fn();
      passed++;
    } catch (e) {
      console.error(`  ✗ FAIL: ${name} ->`, e.message);
      failed++;
    }
  }

  // --------------------------------------------------------------------------
  // 1. SITEMAP.XML & ROBOTS.TXT VERIFICATION
  // --------------------------------------------------------------------------
  console.log('--- 1. Search Engine Crawler Directives (robots.txt & sitemap.xml) ---');

  test(() => {
    const robotsPath = path.join(ROOT_DIR, 'client/public/robots.txt');
    assert(fs.existsSync(robotsPath), 'robots.txt exists in client/public', 'SEO');
    const content = fs.readFileSync(robotsPath, 'utf8');
    assert(content.includes('User-agent: *'), 'robots.txt specifies wildcard user-agent', 'SEO');
    assert(content.includes('Disallow: /admin/'), 'robots.txt disallows /admin/', 'SEO');
    assert(content.includes('Disallow: /hr/'), 'robots.txt disallows /hr/', 'SEO');
    assert(content.includes('Disallow: /api/'), 'robots.txt disallows /api/', 'SEO');
    assert(content.includes('Disallow: /careers/jobs/*/apply'), 'robots.txt disallows job apply forms', 'SEO');
    assert(content.includes('Disallow: /careers/internships/*/apply'), 'robots.txt disallows internship apply forms', 'SEO');
    assert(content.includes('Sitemap: https://www.zimogroups.com/sitemap.xml'), 'robots.txt references sitemap.xml location', 'SEO');
  }, 'robots.txt specification');

  test(() => {
    const sitemapPath = path.join(ROOT_DIR, 'client/public/sitemap.xml');
    assert(fs.existsSync(sitemapPath), 'sitemap.xml exists in client/public', 'SEO');
    const content = fs.readFileSync(sitemapPath, 'utf8');
    assert(content.includes('<loc>https://www.zimogroups.com/</loc>'), 'sitemap includes root URL', 'SEO');
    assert(content.includes('<loc>https://www.zimogroups.com/about</loc>'), 'sitemap includes /about', 'SEO');
    assert(content.includes('<loc>https://www.zimogroups.com/estate/properties</loc>'), 'sitemap includes /estate/properties', 'SEO');
    assert(content.includes('<loc>https://www.zimogroups.com/careers</loc>'), 'sitemap includes /careers', 'SEO');
    assert(content.includes('<loc>https://www.zimogroups.com/contact</loc>'), 'sitemap includes /contact', 'SEO');
    assert(content.includes('<loc>https://www.zimogroups.com/privacy</loc>'), 'sitemap includes /privacy', 'SEO');
    // Ensure no private or candidate application routes in sitemap
    assert(!content.includes('/admin'), 'sitemap strictly excludes /admin URLs', 'SEO');
    assert(!content.includes('/hr'), 'sitemap strictly excludes /hr URLs', 'SEO');
    assert(!content.includes('/apply'), 'sitemap strictly excludes candidate application URLs', 'SEO');
  }, 'sitemap.xml specification');

  // --------------------------------------------------------------------------
  // 2. SECRET SCAN IN FRONTEND PRODUCTION ASSETS
  // --------------------------------------------------------------------------
  console.log('\n--- 2. Secret Scan in Client Production Bundle ---');

  test(() => {
    const distAssetsDir = path.join(ROOT_DIR, 'client/dist/assets');
    assert(fs.existsSync(distAssetsDir), 'client/dist/assets build directory exists', 'Security');

    const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    assert(jsFiles.length > 0, 'Production JavaScript chunks are present', 'Security');

    let totalJsBytes = 0;
    const forbiddenPatterns = [
      /DATABASE_URL/i,
      /postgres:\/\//i,
      /JWT_SECRET/i,
      /INITIAL_ADMIN_SETUP_TOKEN/i,
      /S3_SECRET_ACCESS_KEY/i,
      /password_placeholder/i,
      /corporate_smtp_password/i,
    ];

    for (const file of jsFiles) {
      const filePath = path.join(distAssetsDir, file);
      const code = fs.readFileSync(filePath, 'utf8');
      totalJsBytes += code.length;

      for (const pattern of forbiddenPatterns) {
        assert(
          !pattern.test(code),
          `Production chunk ${file} strictly free of sensitive credential pattern: ${pattern}`,
          'Security'
        );
      }
    }

    assert(
      totalJsBytes > 0,
      `Audited ${jsFiles.length} production bundle chunks (${Math.round(totalJsBytes / 1024)} kB) - ZERO secrets found`,
      'Security'
    );
  }, 'Frontend bundle secret audit');

  // --------------------------------------------------------------------------
  // 3. ZERO UNVERIFIED STRUCTURED DATA
  // --------------------------------------------------------------------------
  console.log('\n--- 3. Anti-Fabrication Structured Data Audit ---');

  test(() => {
    const distIndex = path.join(ROOT_DIR, 'client/dist/index.html');
    assert(fs.existsSync(distIndex), 'client/dist/index.html exists', 'Compliance');
    const indexHtml = fs.readFileSync(distIndex, 'utf8');

    // Anti-fabrication check: no unverified JSON-LD
    assert(
      !indexHtml.includes('application/ld+json'),
      'Production index.html contains ZERO unverified JSON-LD structured schemas',
      'Compliance'
    );
  }, 'Structured data compliance');

  // --------------------------------------------------------------------------
  // 4. PRODUCTION ERROR SANITIZATION & LOGGING PURITY
  // --------------------------------------------------------------------------
  console.log('\n--- 4. Error Sanitization & Production Logging Purity ---');

  test(() => {
    const apiStandardsPath = path.join(ROOT_DIR, 'server/src/middleware/apiStandards.ts');
    assert(fs.existsSync(apiStandardsPath), 'apiStandards.ts exists', 'Production');
    const code = fs.readFileSync(apiStandardsPath, 'utf8');

    assert(
      code.includes("process.env.NODE_ENV === 'production'"),
      'Centralized error handler checks process.env.NODE_ENV === "production"',
      'Production'
    );
    assert(
      code.includes('An internal operational error occurred'),
      'Production errors sanitized to generic message hiding internals',
      'Production'
    );
  }, 'Generic production error handler verification');

  // --------------------------------------------------------------------------
  // 5. CLIENT-SIDE ROUTING FALLBACK IN SERVER
  // --------------------------------------------------------------------------
  console.log('\n--- 5. Static Asset Serving & SPA Routing Fallback ---');

  test(() => {
    const serverPath = path.join(ROOT_DIR, 'server/src/server.ts');
    assert(fs.existsSync(serverPath), 'server.ts exists', 'Production');
    const serverCode = fs.readFileSync(serverPath, 'utf8');

    assert(
      serverCode.includes("app.get('/robots.txt'"),
      'Express explicitly serves /robots.txt endpoint',
      'Production'
    );
    assert(
      serverCode.includes("app.get('/sitemap.xml'"),
      'Express explicitly serves /sitemap.xml endpoint',
      'Production'
    );
    assert(
      serverCode.includes('express.static(CLIENT_DIST'),
      'Express serves static assets from client/dist',
      'Production'
    );
    assert(
      serverCode.includes("app.get('*'"),
      'Express provides wildcard client-side routing fallback to index.html',
      'Production'
    );
    assert(
      serverCode.includes("if (req.path.startsWith('/api'))"),
      'SPA fallback strictly respects /api namespace',
      'Production'
    );
  }, 'Client routing fallback configuration');

  // --------------------------------------------------------------------------
  // 6. DYNAMIC SEO & METADATA BROWSER TEST (HEADLESS CHROMIUM)
  // --------------------------------------------------------------------------
  console.log('\n--- 6. Browser-Verified Metadata & Canonical Directives ---');

  // Find Chrome on Windows
  const chromePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Users\\' + (process.env.USERNAME || 'kv240') + '\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe',
  ];
  const executablePath = chromePaths.find((p) => fs.existsSync(p));

  if (!executablePath) {
    console.warn('  [WARN]: Chrome not found for browser SEO check. Skipping browser head inspection.');
  } else {
    await asyncTest(async () => {
      // Start lightweight native static server on port 4190
      const http = await import('http');
      const distDir = path.join(ROOT_DIR, 'client/dist');
      const mimeTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
        '.txt': 'text/plain',
        '.xml': 'application/xml',
      };

      const staticServer = http.createServer((req, res) => {
        let filePath = path.join(distDir, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          filePath = path.join(distDir, 'index.html');
        }
        const ext = path.extname(filePath).toLowerCase();
        const contentType = mimeTypes[ext] || 'application/octet-stream';
        try {
          const content = fs.readFileSync(filePath);
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        } catch {
          res.writeHead(404);
          res.end('Not Found');
        }
      });

      await new Promise((resolve) => staticServer.listen(4190, resolve));

      const browser = await puppeteer.launch({
        executablePath,
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });

      try {
        const page = await browser.newPage();

        // Check Home Page (/)
        await page.goto('http://127.0.0.1:4190/', { waitUntil: 'networkidle0' });
        const homeTitle = await page.title();
        assert(homeTitle.includes('ZIMO Groups'), 'Home page title includes "ZIMO Groups"', 'SEO');
        const homeDesc = await page.$eval('meta[name="description"]', (el) => el.getAttribute('content'));
        assert(homeDesc.includes('Tamil Nadu'), 'Home meta description includes regional focus', 'SEO');
        const homeRobots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content'));
        assert(homeRobots === 'index, follow', 'Public home page has "index, follow" robots directive', 'SEO');
        const homeCanonical = await page.$eval('link[rel="canonical"]', (el) => el.getAttribute('href'));
        assert(homeCanonical.endsWith('/'), 'Canonical link points to root (/)', 'SEO');
        const homeOgTitle = await page.$eval('meta[property="og:title"]', (el) => el.getAttribute('content'));
        assert(homeOgTitle.length > 5, 'Open Graph og:title present and populated', 'SEO');
        const homeTwitter = await page.$eval('meta[name="twitter:card"]', (el) => el.getAttribute('content'));
        assert(homeTwitter === 'summary_large_image', 'Twitter card meta set to summary_large_image', 'SEO');

        // Check Private Admin Login (/admin/login)
        await page.goto('http://127.0.0.1:4190/admin/login', { waitUntil: 'networkidle0' });
        const adminRobots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content'));
        assert(
          adminRobots === 'noindex, nofollow',
          '/admin/login strictly sets <meta name="robots" content="noindex, nofollow">',
          'SEO'
        );

        // Check Private Job Application Form (/careers/jobs/DEMO-JOB-001/apply)
        await page.goto('http://127.0.0.1:4190/careers/jobs/DEMO-JOB-001/apply', { waitUntil: 'networkidle0' });
        const applyRobots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content'));
        assert(
          applyRobots === 'noindex, nofollow',
          '/careers/jobs/:id/apply strictly sets <meta name="robots" content="noindex, nofollow">',
          'SEO'
        );

        // Check 404 Route (/some-invalid-page)
        await page.goto('http://127.0.0.1:4190/some-invalid-page', { waitUntil: 'networkidle0' });
        const notFoundTitle = await page.title();
        assert(notFoundTitle.includes('404'), '404 route sets title containing "404"', 'SEO');
        const notFoundRobots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content'));
        assert(
          notFoundRobots === 'noindex, nofollow',
          '404 route strictly sets <meta name="robots" content="noindex, nofollow">',
          'SEO'
        );
      } finally {
        await browser.close();
        await new Promise((resolve) => staticServer.close(resolve));
      }
    }, 'Headless browser dynamic SEO inspection');
  }

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n======================================================');
  console.log(`PHASE 16 AUDIT SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runLaunchPrepAudit();
