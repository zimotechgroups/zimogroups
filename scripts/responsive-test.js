import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../client/dist');

// Candidate browser executable paths on Windows
const BROWSER_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const browserPath = BROWSER_PATHS.find((p) => fs.existsSync(p));
if (!browserPath) {
  console.error('[TEST ERROR] No Chrome or Edge browser found on host.');
  process.exit(1);
}

// Simple static HTTP server to serve client/dist
function startStaticServer(port = 4173) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon',
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('File read error');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

const REQUIRED_WIDTHS = [320, 375, 768, 1024, 1366, 1920];
const ROUTES_TO_TEST = [
  '/',
  '/about',
  '/companies',
  '/companies/estate',
  '/companies/networks',
  '/estate',
  '/networks',
  '/estate/properties',
  '/estate/properties/DEMO-PROP-001',
  '/properties',
  '/careers',
  '/contact',
];

async function runResponsiveTests() {
  console.log(`[RESPONSIVE TEST] Using Browser: ${browserPath}`);
  const port = 4173;
  const server = await startStaticServer(port);
  console.log(`[RESPONSIVE TEST] Preview Server active at http://localhost:${port}`);

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const results = [];
  let totalFailures = 0;

  for (const width of REQUIRED_WIDTHS) {
    const height = width < 768 ? 667 : width < 1024 ? 1024 : 900;
    await page.setViewport({ width, height });

    console.log(`\n--- Testing Viewport Width: ${width}px (Height: ${height}px) ---`);

    for (const route of ROUTES_TO_TEST) {
      const url = `http://localhost:${port}${route}`;
      const consoleErrors = [];
      const errorListener = (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      };
      page.on('console', errorListener);

      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await new Promise((r) => setTimeout(r, 100)); // allow render loop

      // Evaluate horizontal overflow
      const pageMetrics = await page.evaluate(() => {
        const docElem = document.documentElement;
        const body = document.body;
        const scrollWidth = Math.max(docElem.scrollWidth, body.scrollWidth);
        const innerWidth = window.innerWidth;
        const hasHorizontalOverflow = scrollWidth > innerWidth;

        // Check if navigation is visible
        const nav = document.querySelector('nav');
        const hasNav = !!nav;

        // Check header logo
        const logo = document.querySelector('header');
        const hasHeader = !!logo;

        return {
          scrollWidth,
          innerWidth,
          hasHorizontalOverflow,
          hasNav,
          hasHeader,
          pageTitle: document.title,
        };
      });

      page.off('console', errorListener);

      const passed = !pageMetrics.hasHorizontalOverflow && consoleErrors.length === 0;
      if (!passed) totalFailures++;

      results.push({
        width,
        route,
        passed,
        scrollWidth: pageMetrics.scrollWidth,
        innerWidth: pageMetrics.innerWidth,
        consoleErrors,
      });

      const statusIcon = passed ? '✓' : '✗';
      console.log(`  ${statusIcon} Route ${route.padEnd(12)}: scrollWidth=${pageMetrics.scrollWidth}px, innerWidth=${pageMetrics.innerWidth}px ${passed ? 'OK' : 'OVERFLOW'}`);
      if (consoleErrors.length > 0) {
        console.error(`    Console errors:`, consoleErrors);
      }
    }
  }

  await browser.close();
  server.close();

  console.log('\n========================================');
  console.log(`Responsive Test Summary:`);
  console.log(`Total checks: ${results.length}`);
  console.log(`Passed: ${results.filter((r) => r.passed).length}`);
  console.log(`Failed: ${totalFailures}`);
  console.log('========================================\n');

  if (totalFailures > 0) {
    process.exit(1);
  }
}

runResponsiveTests().catch((err) => {
  console.error('[TEST ERROR]:', err);
  process.exit(1);
});

