import puppeteer from 'puppeteer-core';
import fs from 'fs';

const BROWSER_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const browserPath = BROWSER_PATHS.find((p) => fs.existsSync(p));

async function verify() {
  console.log('Verifying http://localhost:5000 with Puppeteer...');
  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  // 1. Check Home page
  await page.goto('http://localhost:5000', { waitUntil: 'networkidle0' });
  
  // Gallery cards
  const galleryCards = await page.$$eval('#operational-domains-gallery .grid > div', (els) =>
    els.map((el) => {
      const badge = el.querySelector('span')?.textContent?.trim();
      const title = el.querySelector('h3')?.textContent?.trim();
      const caption = el.querySelector('p')?.textContent?.trim();
      return { badge, title, caption };
    })
  );

  console.log('\n--- Gallery Cards on Home Page ---');
  console.log(`Total gallery cards count: ${galleryCards.length}`);
  galleryCards.forEach((c, idx) => console.log(`Card ${idx + 1}: [${c.badge}] ${c.title} - ${c.caption}`));

  // 2. Check ZIMO Networks page
  await page.goto('http://localhost:5000/companies/networks', { waitUntil: 'networkidle0' });
  const h1 = await page.$eval('h1', (el) => el.textContent.trim());
  const banner = await page.$eval('#networks-banner', (el) => el.textContent.trim());
  const serviceCards = await page.$$eval('#service-categories h3', (els) => els.map((e) => e.textContent.trim()));

  console.log('\n--- ZIMO Networks Page ---');
  console.log(`H1: ${h1}`);
  console.log(`Banner: ${banner}`);
  console.log(`Rendered Services (${serviceCards.length}):`, serviceCards);

  console.log('\n--- Console Errors ---');
  console.log(`Errors count: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.error('Errors:', consoleErrors);
  }

  await browser.close();
  console.log('\nVerification complete!');
}

verify().catch((err) => {
  console.error(err);
  process.exit(1);
});
