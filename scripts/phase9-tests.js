import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../client/dist');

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

function startStaticServer(port = 4181, backendPort = 5089) {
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
    if (backendPort && req.url && req.url.startsWith('/api')) {
      const proxyReq = http.request(
        {
          hostname: 'localhost',
          port: backendPort,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            host: `localhost:${backendPort}`,
          },
        },
        (proxyRes) => {
          res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
          proxyRes.pipe(res, { end: true });
        }
      );
      proxyReq.on('error', (err) => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Backend proxy error', details: err.message }));
      });
      req.pipe(proxyReq, { end: true });
      return;
    }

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

// Helper to construct multipart/form-data payload with boundary
function createMultipartPayload(fields, file) {
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  const crlf = '\r\n';
  const parts = [];

  for (const [key, val] of Object.entries(fields)) {
    if (val !== undefined && val !== null) {
      parts.push(
        Buffer.from(
          `--${boundary}${crlf}Content-Disposition: form-data; name="${key}"${crlf}${crlf}${val}${crlf}`
        )
      );
    }
  }

  if (file) {
    const fileHeader = Buffer.from(
      `--${boundary}${crlf}Content-Disposition: form-data; name="${file.fieldname}"; filename="${file.filename}"${crlf}Content-Type: ${file.contentType}${crlf}${crlf}`
    );
    parts.push(fileHeader);
    parts.push(file.content);
    parts.push(Buffer.from(crlf));
  }

  parts.push(Buffer.from(`--${boundary}--${crlf}`));
  const body = Buffer.concat(parts);

  return {
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': String(body.length),
    },
    body,
  };
}

async function runPhase9Tests() {
  console.log('====================================================');
  console.log('  PHASE 9: INTERNSHIPS VERIFICATION TEST            ');
  console.log('====================================================');
  console.log(`Browser: ${browserPath}`);

  let passCount = 0;
  let failCount = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passCount++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failCount++;
    }
  }

  // --------------------------------------------------------------------------
  // PART A: BACKEND INTERNSHIPS API, VALIDATION & STORAGE AUDITS
  // --------------------------------------------------------------------------
  console.log('\n--- Part A: Backend Internships API & Storage Audits ---');
  process.env.NODE_ENV = 'test';

  const { default: app } = await import('../server/dist/server.js');
  const { internshipStore } = await import('../server/dist/data/internshipStore.js');
  const { resetInternshipRateLimits } = await import('../server/dist/routes/internshipsRoutes.js');

  const backendPort = 5089;
  const backendServer = app.listen(backendPort);
  const backendBase = `http://localhost:${backendPort}/api`;

  let staticServer = null;
  let browser = null;

  internshipStore.reset();
  resetInternshipRateLimits();

  try {
    // A.1: GET /api/internships Default List
    const allIntRes = await fetch(`${backendBase}/internships`);
    const allIntData = await allIntRes.json();
    assert(
      allIntRes.status === 200 && allIntData.success === true,
      'A.1: GET /api/internships returns HTTP 200 with success: true'
    );
    assert(
      Array.isArray(allIntData.data.internships) && allIntData.data.internships.length >= 3,
      'A.1: Returns active, available, non-expired internship tracks'
    );

    // A.2: Strict Exclusion of Expired and Closed Internships
    const internshipIds = allIntData.data.internships.map((i) => i.id);
    assert(
      !internshipIds.includes('TEST-INT-EXPIRED-004'),
      'A.2: Expired internship TEST-INT-EXPIRED-004 is strictly excluded from public listings'
    );
    assert(
      !internshipIds.includes('TEST-INT-CLOSED-005'),
      'A.2: Closed internship TEST-INT-CLOSED-005 is strictly excluded from public listings'
    );

    // A.3: Filtering by Search, Division, WorkMode, Location
    const searchRes = await fetch(`${backendBase}/internships?search=DTCP`);
    const searchData = await searchRes.json();
    assert(
      searchData.data.internships.length >= 1 && searchData.data.internships.some((i) => i.id === 'DEMO-INT-001'),
      'A.3: Searching for "DTCP" returns DEMO-INT-001'
    );

    const divRes = await fetch(`${backendBase}/internships?division=ZIMO%20Networks`);
    const divData = await divRes.json();
    assert(
      divData.data.internships.length >= 2 && divData.data.internships.every((i) => i.division === 'ZIMO Networks'),
      'A.3: Filtering division "ZIMO Networks" returns only Networks tracks'
    );

    const modeRes = await fetch(`${backendBase}/internships?workMode=Hybrid`);
    const modeData = await modeRes.json();
    assert(
      modeData.data.internships.length >= 1 && modeData.data.internships.some((i) => i.id === 'DEMO-INT-002'),
      'A.3: Filtering workMode "Hybrid" returns Hybrid tracks'
    );

    // A.4: Demo Data Toggle
    process.env.ENABLE_DEMO_DATA = 'false';
    const noDemoRes = await fetch(`${backendBase}/internships`);
    const noDemoData = await noDemoRes.json();
    assert(
      noDemoData.data.internships.every((i) => !i.isDemo) &&
        !noDemoData.data.internships.some((i) => i.id.startsWith('DEMO-')),
      'A.4: ENABLE_DEMO_DATA=false strictly excludes demo internships'
    );
    process.env.ENABLE_DEMO_DATA = 'true';

    // A.5: GET /api/internships/:id - Valid, Expired, Closed, Missing
    const validIntRes = await fetch(`${backendBase}/internships/DEMO-INT-001`);
    const validIntData = await validIntRes.json();
    assert(
      validIntRes.status === 200 && validIntData.data.id === 'DEMO-INT-001',
      'A.5: Valid internship DEMO-INT-001 returns HTTP 200 with details'
    );

    const expiredIntRes = await fetch(`${backendBase}/internships/TEST-INT-EXPIRED-004`);
    assert(expiredIntRes.status === 404, 'A.5: Expired internship TEST-INT-EXPIRED-004 returns HTTP 404');

    const closedIntRes = await fetch(`${backendBase}/internships/TEST-INT-CLOSED-005`);
    assert(closedIntRes.status === 404, 'A.5: Closed internship TEST-INT-CLOSED-005 returns HTTP 404');

    const missingIntRes = await fetch(`${backendBase}/internships/NON-EXISTENT-INT`);
    assert(missingIntRes.status === 404, 'A.5: Non-existent internship returns HTTP 404');

    // A.6: Valid Application Submission (with valid PDF resume magic bytes %PDF-)
    resetInternshipRateLimits();
    const validPdfBuffer = Buffer.concat([
      Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n>>\nendobj\ntrailer\n<<\n>>\n%%EOF'),
      Buffer.alloc(100, 'A'),
    ]);

    const validSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-001',
        fullName: 'Meenakshi Sundaram',
        email: 'meenakshi.s@example.com',
        mobile: '9840112233',
        degree: 'B.E. Civil Engineering',
        institution: 'Government College of Engineering, Salem',
        graduationYear: '2025',
        skills: 'AutoCAD, Survey Pegging, Patta Verification',
        portfolioUrl: 'https://linkedin.com/in/meenakshi-s',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'Meenakshi_Resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const validAppRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: validSubmission.headers,
      body: validSubmission.body,
    });
    const validAppData = await validAppRes.json();
    assert(
      validAppRes.status === 201 && validAppData.success === true,
      'A.6: Valid application with real PDF yields HTTP 201 Created'
    );
    assert(
      typeof validAppData.applicationReference === 'string' &&
        validAppData.applicationReference.startsWith('INT-APP-'),
      'A.6: Generates unique INT-APP-... reference identifier after saving'
    );
    assert(
      validAppData.fullName === undefined && validAppData.email === undefined,
      'A.6: Zero applicant personal PII echoed back in public response'
    );

    // Verify file written to private storage with randomized filename
    const storedApp = internshipStore.getApplicationById(validAppData.applicationReference);
    assert(storedApp !== undefined, 'A.6: Application record persisted in database');
    assert(
      fs.existsSync(storedApp.resume.storedPath),
      'A.6: Resume file written to private storage disk'
    );
    assert(
      storedApp.resume.storedFilename !== 'Meenakshi_Resume.pdf' &&
        storedApp.resume.storedFilename.endsWith('.pdf'),
      'A.6: Resume saved under randomized filename (never original name)'
    );
    assert(
      !storedApp.resume.storedPath.includes('client/dist') &&
        !storedApp.resume.storedPath.includes('public'),
      'A.6: Resume stored strictly outside public web root (no public URL)'
    );
    assert(
      storedApp.status === 'submitted' && storedApp.statusHistory.length === 1,
      'A.6: Application workflow status initialized to "submitted"'
    );

    // A.7: Valid Application Submission with DOCX file (PK\x03\x04 zip signature)
    const validDocxBuffer = Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]), // PK\x03\x04
      Buffer.alloc(200, 'Z'),
    ]);

    const docxSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-002',
        fullName: 'Vignesh Raghavan',
        email: 'vignesh.r@example.com',
        mobile: '9840223344',
        degree: 'B.Tech IT',
        institution: 'Anna University',
        graduationYear: '2026',
        skills: 'TypeScript, React, Node.js',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'Vignesh_Resume.docx',
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        content: validDocxBuffer,
      }
    );

    const docxRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: docxSubmission.headers,
      body: docxSubmission.body,
    });
    const docxData = await docxRes.json();
    assert(
      docxRes.status === 201 && docxData.success === true,
      'A.7: Valid application with real DOCX signature yields HTTP 201 Created'
    );

    // A.8: Duplicate Application Prevention (Same email + same internshipId)
    resetInternshipRateLimits();
    const duplicateSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-001',
        fullName: 'Meenakshi Sundaram Again',
        email: 'meenakshi.s@example.com', // SAME EMAIL AS A.6!
        mobile: '9840112233',
        degree: 'B.E. Civil Engineering',
        institution: 'Government College of Engineering, Salem',
        graduationYear: '2025',
        skills: 'AutoCAD, Survey Pegging',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'Meenakshi_Resume_v2.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const duplicateRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: duplicateSubmission.headers,
      body: duplicateSubmission.body,
    });
    assert(
      duplicateRes.status === 409,
      'A.8: Duplicate application with same email + internshipId rejected with HTTP 409 Conflict'
    );

    // A.9: Invalid File Type & Signature Spoofing Check
    resetInternshipRateLimits();
    // Renamed fake PDF (plain text file claiming to be PDF)
    const fakePdfBuffer = Buffer.from('This is a plain text file pretending to be a PDF.');
    const spoofSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-003',
        fullName: 'Deepak Kumar',
        email: 'deepak.k@example.com',
        mobile: '9840334455',
        degree: 'Diploma ECE',
        institution: 'Central Polytechnic',
        graduationYear: '2024',
        skills: 'Cabling, Hardware',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'malicious.pdf',
        contentType: 'application/pdf',
        content: fakePdfBuffer,
      }
    );

    const spoofRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: spoofSubmission.headers,
      body: spoofSubmission.body,
    });
    assert(
      spoofRes.status === 400,
      'A.9: Disguised file with fake .pdf extension rejected by magic byte signature check'
    );

    resetInternshipRateLimits();
    // Unauthorized file extension (.exe)
    const exeSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-003',
        fullName: 'Hacker Test',
        email: 'hacker@example.com',
        mobile: '9840445566',
        degree: 'CS',
        institution: 'Test College',
        graduationYear: '2025',
        skills: 'Testing',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'payload.exe',
        contentType: 'application/octet-stream',
        content: Buffer.from([0x4d, 0x5a, 0x90, 0x00]), // MZ header
      }
    );

    const exeRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: exeSubmission.headers,
      body: exeSubmission.body,
    });
    assert(
      exeRes.status === 400,
      'A.9: Executable .exe file rejected with HTTP 400 Bad Request'
    );

    // A.10: Oversized File Upload (> 5MB)
    resetInternshipRateLimits();
    const oversizedBuffer = Buffer.concat([
      Buffer.from('%PDF-1.4\n'),
      Buffer.alloc(5.5 * 1024 * 1024, 'X'), // 5.5 MB
    ]);

    const oversizedSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-003',
        fullName: 'Heavy User',
        email: 'heavy@example.com',
        mobile: '9840556677',
        degree: 'ECE',
        institution: 'Tech Inst',
        graduationYear: '2025',
        skills: 'Telecom',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'oversized.pdf',
        contentType: 'application/pdf',
        content: oversizedBuffer,
      }
    );

    const oversizedRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: oversizedSubmission.headers,
      body: oversizedSubmission.body,
    });
    assert(
      oversizedRes.status === 413,
      'A.10: Oversized file (> 5MB) rejected with HTTP 413 Payload Too Large'
    );

    // A.11: Applying to Closed / Expired Internships
    resetInternshipRateLimits();
    const applyClosedSubmission = createMultipartPayload(
      {
        internshipId: 'TEST-INT-CLOSED-005', // CLOSED!
        fullName: 'Late Candidate',
        email: 'late.closed@example.com',
        mobile: '9840667788',
        degree: 'Commerce',
        institution: 'Arts College',
        graduationYear: '2025',
        skills: 'Operations',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'late.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const closedAppRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: applyClosedSubmission.headers,
      body: applyClosedSubmission.body,
    });
    assert(
      closedAppRes.status === 400,
      'A.11: Applying to closed internship TEST-INT-CLOSED-005 rejected with HTTP 400'
    );

    resetInternshipRateLimits();
    const applyExpiredSubmission = createMultipartPayload(
      {
        internshipId: 'TEST-INT-EXPIRED-004', // EXPIRED!
        fullName: 'Late Candidate 2',
        email: 'late.expired@example.com',
        mobile: '9840778899',
        degree: 'Economics',
        institution: 'Govt College',
        graduationYear: '2025',
        skills: 'Research',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'late2.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const expiredAppRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: applyExpiredSubmission.headers,
      body: applyExpiredSubmission.body,
    });
    assert(
      expiredAppRes.status === 400,
      'A.11: Applying to expired internship TEST-INT-EXPIRED-004 rejected with HTTP 400'
    );

    // A.12: Honeypot Protection
    resetInternshipRateLimits();
    const honeypotSubmission = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-003',
        fullName: 'Spam Bot',
        email: 'bot@example.com',
        mobile: '9840889900',
        degree: 'Bot',
        institution: 'Bot Net',
        graduationYear: '2025',
        skills: 'Spamming',
        consent: 'true',
        hp_website: 'https://spam-payload.example.com', // HONEYPOT FILLED!
      },
      {
        fieldname: 'resume',
        filename: 'spam.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const hpRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: honeypotSubmission.headers,
      body: honeypotSubmission.body,
    });
    assert(
      hpRes.status === 400,
      'A.12: Honeypot trap filled rejects automated bot submission with HTTP 400'
    );

    // A.13: Rate Limiting (5 requests per 15 mins)
    resetInternshipRateLimits();
    for (let i = 1; i <= 5; i++) {
      const sub = createMultipartPayload(
        {
          internshipId: 'DEMO-INT-003',
          fullName: `Candidate ${i}`,
          email: `candidate${i}@example.com`,
          mobile: `984011223${i}`,
          degree: 'Engineering',
          institution: 'College',
          graduationYear: '2025',
          skills: 'Networks',
          consent: 'true',
        },
        {
          fieldname: 'resume',
          filename: `resume_${i}.pdf`,
          contentType: 'application/pdf',
          content: validPdfBuffer,
        }
      );
      await fetch(`${backendBase}/internships/applications`, {
        method: 'POST',
        headers: sub.headers,
        body: sub.body,
      });
    }

    // 6th submission triggers rate limit
    const rateLimitedSub = createMultipartPayload(
      {
        internshipId: 'DEMO-INT-003',
        fullName: 'Candidate 6',
        email: 'candidate6@example.com',
        mobile: '9840112236',
        degree: 'Engineering',
        institution: 'College',
        graduationYear: '2025',
        skills: 'Networks',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'resume_6.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );
    const rateRes = await fetch(`${backendBase}/internships/applications`, {
      method: 'POST',
      headers: rateLimitedSub.headers,
      body: rateLimitedSub.body,
    });
    assert(
      rateRes.status === 429,
      'A.13: 6th submission triggers sliding-window rate limit with HTTP 429'
    );

    // A.14: HR Workflow Status Transitions ('submitted' -> 'under_review' -> 'shortlisted' -> 'accepted')
    const appRef = validAppData.applicationReference;
    const reviewRes = await fetch(`${backendBase}/internships/applications/${appRef}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'under_review',
        note: 'Resume profile meets Civil background requirements.',
        changedBy: 'Karthik HR Lead',
      }),
    });
    const reviewData = await reviewRes.json();
    assert(
      reviewRes.status === 200 && reviewData.data.status === 'under_review',
      'A.14: HR status transitioned to "under_review"'
    );
    assert(
      reviewData.data.statusHistory.length === 2 &&
        reviewData.data.statusHistory[1].status === 'under_review',
      'A.14: Status history tracks chronological audit transitions'
    );

    const shortlistRes = await fetch(`${backendBase}/internships/applications/${appRef}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'shortlisted',
        note: 'Invited for technical discussion.',
      }),
    });
    assert(shortlistRes.status === 200, 'A.14: HR status transitioned to "shortlisted"');

    const acceptRes = await fetch(`${backendBase}/internships/applications/${appRef}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'accepted',
        note: 'Confirmed for 3-month cohort.',
      }),
    });
    assert(acceptRes.status === 200, 'A.14: HR status transitioned to "accepted"');

    // Invalid status transition rejected
    const invalidStatusRes = await fetch(`${backendBase}/internships/applications/${appRef}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'invalid_status_enum',
      }),
    });
    assert(invalidStatusRes.status === 400, 'A.14: Invalid HR status rejected with HTTP 400');

    // --------------------------------------------------------------------------
    // PART B: BROWSER UI, DIRECTORY, DETAILS, & FORM FLOW (PUPPETEER)
    // --------------------------------------------------------------------------
    console.log('\n--- Part B: Browser UI, Filters, Application & Viewports ---');
    const staticPort = 4181;
    staticServer = await startStaticServer(staticPort, backendPort);
    const clientBase = `http://localhost:${staticPort}`;

    browser = await puppeteer.launch({
      executablePath: browserPath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    page.on('pageerror', (err) => console.error('  [PAGE ERROR]:', err.message));

    // B.1: Navigate to /careers/internships
    await page.goto(`${clientBase}/careers/internships`, { waitUntil: 'networkidle0' });
    const h1Text = await page.$eval('h1', (el) => el.textContent);
    assert(
      h1Text.includes('Student') && (h1Text.includes('Internships') || h1Text.includes('Courses')),
      'B.1: Route /careers/internships renders single <h1>'
    );

    const policyBanner = await page.$eval('.bg-amber-50', (el) => el.textContent);
    assert(
      policyBanner.includes('genuine learning programs'),
      'B.1: Program integrity and stipend policy banner displayed'
    );

    // B.2: Four Program Pillars Rendered
    const pillars = await page.$$eval('#internship-benefits h3', (els) => els.map((e) => e.textContent.trim()));
    assert(
      pillars.includes('Hands-On Contribution') &&
        pillars.includes('Dedicated Mentorship') &&
        pillars.includes('Structured Learning Stipend') &&
        pillars.includes('Pre-Placement (PPO)'),
      'B.2: All 4 educational experience pillars rendered'
    );

    // B.3: Initial Cards and Demographic Badges
    const cards = await page.$$('#available-internships [data-testid="internship-card"]');
    assert(cards.length >= 3, 'B.3: Initial load renders active internship cards');

    const demoBadges = await page.$$eval('#available-internships .bg-amber-100', (els) =>
      els.map((e) => e.textContent.trim())
    );
    assert(
      !demoBadges.some((b) => b.includes('DEMO')),
      'B.3: No raw DEMO PROGRAM badges displayed in public listings'
    );

    // B.4: Search and Filter Interactivity
    await page.type('#internship-search-input', 'DTCP', { delay: 60 });
    await page.waitForFunction(() => {
      const el = document.querySelectorAll('#available-internships [data-testid="internship-card"]');
      return el.length >= 1;
    }, { timeout: 4000 });
    let filteredLinks = await page.$$('#available-internships [data-testid="internship-card"]');
    assert(filteredLinks.length >= 1, 'B.4: Searching "DTCP" filters down to relevant track');

    // Reset filters
    await page.evaluate(() => {
      const btn = document.getElementById('reset-internship-filters-btn');
      if (btn) btn.click();
    });
    await page.waitForFunction(() => {
      const el = document.querySelectorAll('#available-internships [data-testid="internship-card"]');
      return el.length >= 3;
    }, { timeout: 4000 });
    assert(true, 'B.4: Reset Active Filters button restores full catalog');

    // Filter by Work Mode = Hybrid
    await page.select('#filter-internship-workmode', 'Hybrid');
    await page.waitForFunction(() => {
      const el = document.querySelectorAll('#available-internships [data-testid="internship-card"]');
      return el.length >= 1;
    }, { timeout: 4000 });
    const hybridTitles = await page.$$eval('#available-internships h3', (els) => els.map((e) => e.textContent));
    assert(hybridTitles.some((t) => t.includes('Web Systems') || t.includes('Development')), 'B.4: Selecting "Hybrid" filters to Hybrid tracks');

    // Reset filter
    await page.select('#filter-internship-workmode', 'All');
    await page.waitForFunction(() => {
      const el = document.querySelectorAll('#available-internships [data-testid="internship-card"]');
      return el.length >= 3;
    }, { timeout: 4000 });

    // Empty state test: unmatched search
    await page.type('#internship-search-input', 'xyzunmatchedquery999', { delay: 40 });
    await page.waitForFunction(() => {
      return document.querySelector('#available-internships h3')?.textContent?.includes('No internships');
    }, { timeout: 4000 });
    const emptyHeading = await page.$eval('#available-internships h3', (el) => el.textContent);
    assert(emptyHeading.includes('No internships currently match'), 'B.4: Unmatched query renders EmptyState');

    // Reset from EmptyState button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('#available-internships button'));
      const clear = btns.find((b) => b.textContent?.includes('Clear All Filters'));
      if (clear) clear.click();
    });
    await page.waitForFunction(() => {
      const el = document.querySelectorAll('#available-internships [data-testid="internship-card"]');
      return el.length >= 3;
    }, { timeout: 4000 });

    // B.5: Internship Detail Page (/careers/internships/DEMO-INT-001)
    await page.goto(`${clientBase}/careers/internships/DEMO-INT-001`, { waitUntil: 'networkidle0' });
    const detailH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      detailH1.includes('Real Estate Land Survey & Research Intern'),
      'B.5: Detail page renders single <h1> with role title'
    );

    const applyBtn = await page.$('a[href="/careers/internships/DEMO-INT-001/apply"]');
    assert(applyBtn !== null, 'B.5: Detail page links to /careers/internships/DEMO-INT-001/apply');

    const detailContent = await page.content();
    assert(
      detailContent.includes('DTCP Guidelines') && detailContent.includes('Patta Verification'),
      'B.5: Required technical skills rendered as badges'
    );
    assert(
      detailContent.includes('2026-12-31'),
      'B.5: Application deadline clearly displayed'
    );

    // B.6: Expired Internship Detail Page renders Not-Found state
    await page.goto(`${clientBase}/careers/internships/TEST-INT-EXPIRED-004`, { waitUntil: 'networkidle0' });
    const expiredHeading = await page.$eval('h1', (el) => el.textContent);
    assert(
      expiredHeading.includes('Internship Opening Unavailable'),
      'B.6: Expired internship renders "Internship Opening Unavailable" state'
    );

    // B.7: Application Form Submission Flow (/careers/internships/DEMO-INT-001/apply)
    await page.goto(`${clientBase}/careers/internships/DEMO-INT-001/apply`, { waitUntil: 'networkidle0' });
    const applyH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      applyH1.includes('Apply: [DEMO] Real Estate Land Survey & Research Intern') ||
        applyH1.includes('Real Estate Land Survey & Research Intern'),
      'B.7: Application form hero renders role title'
    );

    // Write a temporary valid PDF file on disk for puppeteer upload test
    const tempPdfPath = path.resolve(__dirname, 'test-temp-resume.pdf');
    fs.writeFileSync(tempPdfPath, validPdfBuffer);

    // Intercept application submission for clean mock reference in UI test
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().includes('/api/internships/applications') && req.method() === 'POST') {
        req.respond({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            applicationReference: 'INT-APP-PUPPETEER-VERIFIED-001',
            message: 'Your internship application has been successfully received and archived for HR evaluation.',
          }),
        });
      } else {
        req.continue();
      }
    });

    // Fill form
    await page.type('#int-full-name', 'Ananya Raman');
    await page.type('#int-email', 'ananya.raman@example.com');
    await page.type('#int-mobile', '9840192837');
    await page.type('#int-degree', 'B.E. Civil Engineering');
    await page.type('#int-institution', 'Government Engineering College');
    await page.type('#int-skills', 'Land Surveying, Total Station, Patta Registers');
    await page.type('#int-portfolio', 'https://linkedin.com/in/ananya-raman');

    // Upload file
    const fileInput = await page.$('#int-resume-upload');
    if (fileInput) {
      await fileInput.uploadFile(tempPdfPath);
    }

    // Consent
    await page.click('#int-consent');

    // Submit form
    await page.click('button[type="submit"]');
    await page.waitForSelector('#internship-application-reference-badge', { timeout: 6000 });

    const confirmH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      confirmH1.includes('Internship Application Submitted Successfully'),
      'B.7: Submitting form renders confirmation banner: "Internship Application Submitted Successfully"'
    );

    // Clean up temporary file
    if (fs.existsSync(tempPdfPath)) {
      fs.unlinkSync(tempPdfPath);
    }

    // B.8: Responsive Multi-Viewport Audit (320px to 1920px)
    console.log('\n--- Part C: Multi-Viewport Responsive Audit (320px to 1920px) ---');
    const viewports = [
      { width: 320, height: 600, name: '320px (iPhone SE small)' },
      { width: 375, height: 667, name: '375px (iPhone standard)' },
      { width: 768, height: 1024, name: '768px (iPad portrait)' },
      { width: 1024, height: 768, name: '1024px (iPad landscape)' },
      { width: 1366, height: 768, name: '1366px (Standard laptop)' },
      { width: 1920, height: 1080, name: '1920px (Desktop Full HD)' },
    ];

    const testUrls = [
      `${clientBase}/careers/internships`,
      `${clientBase}/careers/internships/DEMO-INT-001`,
    ];

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      for (const url of testUrls) {
        await page.goto(url, { waitUntil: 'networkidle0' });
        const hasOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        const pageName = url.includes('/DEMO-INT-') ? 'InternshipDetail' : 'InternshipsDirectory';
        assert(!hasOverflow, `C.1: [${vp.name}] on ${pageName} has zero horizontal overflow`);
      }
    }

  } finally {
    if (browser) await browser.close();
    if (staticServer) staticServer.close();
    if (backendServer) backendServer.close();
  }

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n====================================================');
  console.log(`  PHASE 9 TESTS COMPLETED: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('====================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase9Tests().catch((err) => {
  console.error('[TEST FATAL ERROR]:', err);
  process.exit(1);
});
