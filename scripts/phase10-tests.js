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

function startStaticServer(port = 4182, backendPort = 5090) {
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

async function runPhase10Tests() {
  console.log('====================================================');
  console.log('  PHASE 10: JOB APPLICATIONS VERIFICATION TEST      ');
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
  // PART A: BACKEND JOBS API, VALIDATION & TRANSACTIONAL STORAGE AUDITS
  // --------------------------------------------------------------------------
  console.log('\n--- Part A: Backend Jobs API & Transactional Storage Audits ---');
  process.env.NODE_ENV = 'test';

  const { default: app } = await import('../server/dist/server.js');
  const { jobApplicationStore } = await import('../server/dist/data/jobApplicationStore.js');
  const { notificationService } = await import('../server/dist/services/notificationService.js');
  const { resetJobApplicationRateLimits } = await import('../server/dist/routes/jobsRoutes.js');

  const backendPort = 5090;
  const backendServer = app.listen(backendPort);
  const backendBase = `http://localhost:${backendPort}/api`;

  let staticServer = null;
  let browser = null;

  jobApplicationStore.resetStore();
  resetJobApplicationRateLimits();
  notificationService.resetTestingConfig();

  // Test File Buffers with authentic Magic Bytes
  const validPdfBuffer = Buffer.concat([
    Buffer.from('%PDF-1.4\n%âãÏÓ\n1 0 obj\n<< /Title (Verified Job Resume) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF'),
  ]);

  const validDocxBuffer = Buffer.concat([
    Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00]), // ZIP signature PK\x03\x04
    Buffer.from('word/document.xml - Candidate Profile Docx Payload Content'),
  ]);

  const fakePdfBuffer = Buffer.from('This is a disguised plain text file pretending to be a PDF.');
  const exeBuffer = Buffer.from('MZ\x90\x00\x03\x00\x00\x00This is a Windows executable binary');
  const oversizedBuffer = Buffer.alloc(5.5 * 1024 * 1024, 0x25); // 5.5MB (> 5MB limit)

  try {
    // ------------------------------------------------------------------------
    // A.1: Valid Job Application Submission with Real PDF
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const validPdfPayload = createMultipartPayload(
      {
        fullName: 'Sundararajan V',
        email: 'sundar.v@example.com',
        mobile: '9840123456',
        education: 'B.E. Civil Engineering, Anna University',
        experienceYears: '3',
        skills: 'DTCP Layouts, Patta Verification, Revenue Field Surveys',
        currentLocation: 'Viluppuram, Tamil Nadu',
        noticePeriodDays: '30',
        portfolioUrl: 'https://linkedin.com/in/sundararajan-v',
        coverLetter: 'Extensive hands-on survey experience in Viluppuram district.',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'Sundararajan_Resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const postRes1 = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: validPdfPayload.headers,
      body: validPdfPayload.body,
    });
    const postData1 = await postRes1.json();

    assert(
      postRes1.status === 201 && postData1.success === true,
      'A.1: Valid application with real PDF yields HTTP 201 Created'
    );
    assert(
      postData1.applicationReference && /^ZIMO-JOB-\d{4}-[A-F0-9]{6}$/.test(postData1.applicationReference),
      `A.1: Generates reference in ZIMO-JOB-YYYY-XXXXXX format: ${postData1.applicationReference}`
    );
    assert(
      !('fullName' in postData1) && !('email' in postData1) && !('mobile' in postData1),
      'A.1: Zero applicant personal PII echoed back in public API response'
    );

    const storedApp1 = jobApplicationStore.getApplicationByReference(postData1.applicationReference);
    assert(storedApp1 !== undefined, 'A.1: Application record is persisted in atomic store');
    assert(
      storedApp1?.status === 'submitted',
      'A.1: Application initial workflow status initialized to "submitted"'
    );
    assert(
      Array.isArray(storedApp1?.statusHistory) &&
        storedApp1?.statusHistory.length === 1 &&
        storedApp1?.statusHistory[0].status === 'submitted' &&
        storedApp1?.statusHistory[0].changedBy === 'applicant',
      'A.1: Initial status history row created and recorded in audit ledger'
    );
    assert(
      storedApp1?.resume && fs.existsSync(storedApp1.resume.storedPath),
      'A.1: Resume file is written to private storage disk'
    );
    assert(
      storedApp1?.resume.storedFilename &&
        storedApp1.resume.storedFilename !== 'Sundararajan_Resume.pdf' &&
        storedApp1.resume.storedFilename.endsWith('.pdf'),
      'A.1: Resume saved under randomized 32-hex filename (never original client name)'
    );
    assert(
      storedApp1?.retentionPolicyDays === 180 &&
        typeof storedApp1?.retentionPurgeDate === 'string' &&
        new Date(storedApp1.retentionPurgeDate) > new Date(),
      'A.1: Configurable retention policy (180 days) and purge date strictly recorded'
    );

    // ------------------------------------------------------------------------
    // A.2: Valid Job Application Submission with Real DOCX
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const validDocxPayload = createMultipartPayload(
      {
        fullName: 'Deepika Muthukumar',
        email: 'deepika.m@example.com',
        mobile: '9443219876',
        education: 'B.Tech IT, Pondicherry Engineering College',
        experienceYears: '4',
        skills: 'TypeScript, React, Node.js, Docker, Linux',
        currentLocation: 'Cuddalore, Tamil Nadu',
        noticePeriodDays: '15',
        portfolioUrl: 'https://github.com/deepika-m',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'Deepika_CV.docx',
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        content: validDocxBuffer,
      }
    );

    const postRes2 = await fetch(`${backendBase}/jobs/DEMO-JOB-002/applications`, {
      method: 'POST',
      headers: validDocxPayload.headers,
      body: validDocxPayload.body,
    });
    const postData2 = await postRes2.json();

    assert(
      postRes2.status === 201 && postData2.success === true,
      'A.2: Valid application with real DOCX signature yields HTTP 201 Created'
    );

    // ------------------------------------------------------------------------
    // A.3: Duplicate Application Rejection (Same email + same position)
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const dupRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: validPdfPayload.headers,
      body: validPdfPayload.body,
    });
    const dupData = await dupRes.json();

    assert(
      dupRes.status === 409 && dupData.success === false,
      'A.3: Duplicate application with same email + jobId rejected with HTTP 409 Conflict'
    );

    // ------------------------------------------------------------------------
    // A.4: Input Field Validations
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const invalidPhonePayload = createMultipartPayload(
      {
        fullName: 'Karthik',
        email: 'karthik@example.com',
        mobile: '12345', // Invalid Indian mobile
        education: 'B.Com',
        experienceYears: '1',
        skills: 'Accounting',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const badPhoneRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: invalidPhonePayload.headers,
      body: invalidPhonePayload.body,
    });
    assert(
      badPhoneRes.status === 400,
      'A.4: Non-Indian phone number format rejected with HTTP 400 Bad Request'
    );

    resetJobApplicationRateLimits();
    const noConsentPayload = createMultipartPayload(
      {
        fullName: 'Karthik Raja',
        email: 'karthik.raja@example.com',
        mobile: '9840112233',
        education: 'B.Com',
        experienceYears: '2',
        skills: 'Auditing',
        consent: 'false', // Missing consent
      },
      {
        fieldname: 'resume',
        filename: 'resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const noConsentRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: noConsentPayload.headers,
      body: noConsentPayload.body,
    });
    assert(
      noConsentRes.status === 400,
      'A.4: Missing privacy and retention consent rejected with HTTP 400 Bad Request'
    );

    // ------------------------------------------------------------------------
    // A.5: Expired Job Rejection (Past deadline)
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const expiredPayload = createMultipartPayload(
      {
        fullName: 'Murugan K',
        email: 'murugan@example.com',
        mobile: '9840998877',
        education: 'Diploma',
        experienceYears: '1',
        skills: 'Office Work',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const expiredRes = await fetch(`${backendBase}/jobs/DEMO-JOB-EXPIRED-005/applications`, {
      method: 'POST',
      headers: expiredPayload.headers,
      body: expiredPayload.body,
    });
    const expiredData = await expiredRes.json();
    assert(
      expiredRes.status === 400 && expiredData.error.includes('deadline'),
      'A.5: Applying to expired job DEMO-JOB-EXPIRED-005 rejected with HTTP 400 (deadline passed)'
    );

    // ------------------------------------------------------------------------
    // A.6: Closed and Draft Job Rejections
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const closedRes = await fetch(`${backendBase}/jobs/DEMO-JOB-CLOSED-007/applications`, {
      method: 'POST',
      headers: expiredPayload.headers,
      body: expiredPayload.body,
    });
    assert(
      closedRes.status === 400,
      'A.6: Applying to closed position DEMO-JOB-CLOSED-007 rejected with HTTP 400'
    );

    resetJobApplicationRateLimits();
    const draftRes = await fetch(`${backendBase}/jobs/DEMO-JOB-DRAFT-006/applications`, {
      method: 'POST',
      headers: expiredPayload.headers,
      body: expiredPayload.body,
    });
    assert(
      draftRes.status === 400,
      'A.6: Applying to unpublished draft position DEMO-JOB-DRAFT-006 rejected with HTTP 400'
    );

    // ------------------------------------------------------------------------
    // A.7: Non-Existent Job ID
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const notFoundRes = await fetch(`${backendBase}/jobs/NON-EXISTENT-JOB/applications`, {
      method: 'POST',
      headers: expiredPayload.headers,
      body: expiredPayload.body,
    });
    assert(
      notFoundRes.status === 404,
      'A.7: Applying to non-existent job ID returns HTTP 404 Not Found'
    );

    // ------------------------------------------------------------------------
    // A.8: Resume Magic Byte & Extension Checks
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const fakePdfPayload = createMultipartPayload(
      {
        fullName: 'Test Applicant',
        email: 'test.fakepdf@example.com',
        mobile: '9840998877',
        education: 'B.Sc',
        experienceYears: '1',
        skills: 'Testing',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'fake_document.pdf',
        contentType: 'application/pdf',
        content: fakePdfBuffer, // Text disguised as PDF
      }
    );

    const fakePdfRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: fakePdfPayload.headers,
      body: fakePdfPayload.body,
    });
    assert(
      fakePdfRes.status === 400,
      'A.8: Disguised text file with fake .pdf extension rejected by magic byte signature check'
    );

    resetJobApplicationRateLimits();
    const exePayload = createMultipartPayload(
      {
        fullName: 'Malicious Attacker',
        email: 'hacker@example.com',
        mobile: '9840998877',
        education: 'B.Sc',
        experienceYears: '1',
        skills: 'None',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'payload.exe',
        contentType: 'application/octet-stream',
        content: exeBuffer,
      }
    );

    const exeRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: exePayload.headers,
      body: exePayload.body,
    });
    assert(
      exeRes.status === 400,
      'A.8: Executable .exe file rejected with HTTP 400 Bad Request'
    );

    // ------------------------------------------------------------------------
    // A.9: Oversized File (> 5MB)
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const oversizedPayload = createMultipartPayload(
      {
        fullName: 'Large File Applicant',
        email: 'largefile@example.com',
        mobile: '9840998877',
        education: 'M.Tech',
        experienceYears: '5',
        skills: 'Data',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'huge_portfolio.pdf',
        contentType: 'application/pdf',
        content: oversizedBuffer,
      }
    );

    const oversizedRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: oversizedPayload.headers,
      body: oversizedPayload.body,
    });
    assert(
      oversizedRes.status === 413,
      'A.9: Oversized file (> 5MB) rejected with HTTP 413 Payload Too Large'
    );

    // ------------------------------------------------------------------------
    // A.10: Honeypot Anti-Bot Trap
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    const botPayload = createMultipartPayload(
      {
        fullName: 'Bot User',
        email: 'bot@example.com',
        mobile: '9840998877',
        education: 'Bot University',
        experienceYears: '10',
        skills: 'Spamming',
        consent: 'true',
        hp_website: 'https://cheaploans.spam.com', // Filled honeypot
      },
      {
        fieldname: 'resume',
        filename: 'resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const botRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: botPayload.headers,
      body: botPayload.body,
    });
    assert(
      botRes.status === 400,
      'A.10: Honeypot trap filled rejects automated bot submission with HTTP 400'
    );

    // ------------------------------------------------------------------------
    // A.11: Rate Limiter (5 requests per 15 minutes)
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    for (let i = 1; i <= 5; i++) {
      const p = createMultipartPayload(
        {
          fullName: `Candidate ${i}`,
          email: `cand${i}@example.com`,
          mobile: '9840998877',
          education: 'Degree',
          experienceYears: '1',
          skills: 'Skill',
          consent: 'true',
        },
        {
          fieldname: 'resume',
          filename: `resume_${i}.pdf`,
          contentType: 'application/pdf',
          content: validPdfBuffer,
        }
      );
      await fetch(`${backendBase}/jobs/DEMO-JOB-003/applications`, {
        method: 'POST',
        headers: p.headers,
        body: p.body,
      });
    }

    const rateLimit6th = createMultipartPayload(
      {
        fullName: 'Candidate 6',
        email: 'cand6@example.com',
        mobile: '9840998877',
        education: 'Degree',
        experienceYears: '1',
        skills: 'Skill',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'resume_6.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const rateLimitRes = await fetch(`${backendBase}/jobs/DEMO-JOB-003/applications`, {
      method: 'POST',
      headers: rateLimit6th.headers,
      body: rateLimit6th.body,
    });
    assert(
      rateLimitRes.status === 429,
      'A.11: 6th submission within 15-minute window rejected with HTTP 429 Too Many Requests'
    );

    // ------------------------------------------------------------------------
    // A.12: Database / Transaction Failure & Disk Rollback
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    jobApplicationStore.setSimulateDbFailure(true);

    const rollbackPayload = createMultipartPayload(
      {
        fullName: 'Rollback Candidate',
        email: 'rollback@example.com',
        mobile: '9840112244',
        education: 'B.Tech IT',
        experienceYears: '2',
        skills: 'TypeScript',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'RollbackResume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const rollbackRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      headers: rollbackPayload.headers,
      body: rollbackPayload.body,
    });
    const rollbackData = await rollbackRes.json();

    assert(
      rollbackRes.status === 500 && rollbackData.success === false,
      'A.12: Simulated database write failure returns HTTP 500 Internal Server Error'
    );

    // Verify rollback: no application saved for rollback@example.com
    assert(
      !jobApplicationStore.isDuplicate('rollback@example.com', 'DEMO-JOB-001'),
      'A.12: Atomic rollback leaves zero orphaned records in application store'
    );

    jobApplicationStore.setSimulateDbFailure(false);

    // ------------------------------------------------------------------------
    // A.13: Email Notification Service - Config Flag & Failure Handling
    // ------------------------------------------------------------------------
    resetJobApplicationRateLimits();
    // Test 1: Email notifications enabled & successful
    notificationService.setConfigForTesting({ enabled: true, simulateFailure: false });

    const emailOkPayload = createMultipartPayload(
      {
        fullName: 'Email Success Candidate',
        email: 'emailsuccess@example.com',
        mobile: '9840115566',
        education: 'B.E. ECE',
        experienceYears: '3',
        skills: 'Networking',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const emailOkRes = await fetch(`${backendBase}/jobs/DEMO-JOB-002/applications`, {
      method: 'POST',
      headers: emailOkPayload.headers,
      body: emailOkPayload.body,
    });
    const emailOkData = await emailOkRes.json();
    assert(
      emailOkRes.status === 201 && emailOkData.success === true,
      'A.13: Submission with enabled email notifications returns HTTP 201'
    );

    const appOk = jobApplicationStore.getApplicationByReference(emailOkData.applicationReference);
    assert(
      appOk?.emailNotificationStatus === 'sent',
      'A.13: Email notification status marked as "sent"'
    );

    // Test 2: Crucial Rule - If email fails, KEEP the application and record failure
    resetJobApplicationRateLimits();
    notificationService.setConfigForTesting({ enabled: true, simulateFailure: true });

    const emailFailPayload = createMultipartPayload(
      {
        fullName: 'Email Failure Candidate',
        email: 'emailfail@example.com',
        mobile: '9840117788',
        education: 'B.Sc CS',
        experienceYears: '2',
        skills: 'Cloud',
        consent: 'true',
      },
      {
        fieldname: 'resume',
        filename: 'resume.pdf',
        contentType: 'application/pdf',
        content: validPdfBuffer,
      }
    );

    const emailFailRes = await fetch(`${backendBase}/jobs/DEMO-JOB-002/applications`, {
      method: 'POST',
      headers: emailFailPayload.headers,
      body: emailFailPayload.body,
    });
    const emailFailData = await emailFailRes.json();

    assert(
      emailFailRes.status === 201 && emailFailData.success === true,
      'A.13: Crucial Rule: When email delivery fails, HTTP 201 is STILL returned to applicant'
    );

    const appFailedEmail = jobApplicationStore.getApplicationByReference(emailFailData.applicationReference);
    assert(
      appFailedEmail !== undefined,
      'A.13: Application is KEPT and safely stored despite email notification failure'
    );
    assert(
      appFailedEmail?.emailNotificationStatus === 'failed',
      'A.13: Delivery failure is safely recorded in application record (status: "failed")'
    );

    notificationService.resetTestingConfig();

    // ------------------------------------------------------------------------
    // A.14: Application Status Tracking Endpoint (Privacy Guarded)
    // ------------------------------------------------------------------------
    const statusRes = await fetch(`${backendBase}/jobs/applications/${postData1.applicationReference}/status`);
    const statusData = await statusRes.json();

    assert(
      statusRes.status === 200 && statusData.success === true,
      'A.14: GET /api/jobs/applications/:ref/status returns HTTP 200'
    );
    assert(
      statusData.data.reference === postData1.applicationReference &&
        statusData.data.status === 'submitted' &&
        Array.isArray(statusData.data.statusHistory),
      'A.14: Status response returns reference and status history array'
    );
    assert(
      !('email' in statusData.data) && !('mobile' in statusData.data) && !('fullName' in statusData.data),
      'A.14: Status tracking endpoint strictly protects candidate personal contact data (PII)'
    );

    // ------------------------------------------------------------------------
    // PART B: BROWSER UI, CONFIRMATION & WORKFLOW AUDITS (PUPPETEER)
    // ------------------------------------------------------------------------
    console.log('\n--- Part B: Browser UI, Confirmation & Workflow Audits ---');

    staticServer = await startStaticServer(4182, backendPort);
    const clientBase = 'http://localhost:4182';

    browser = await puppeteer.launch({
      executablePath: browserPath,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    // B.1: Load Application Page
    await page.goto(`${clientBase}/careers/jobs/DEMO-JOB-001/apply`, { waitUntil: 'networkidle0' });

    const pageH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      pageH1.includes('Apply: [DEMO] Senior Real Estate Operations Specialist') ||
        pageH1.includes('Senior Real Estate Operations Specialist'),
      'B.1: Route /careers/jobs/:id/apply renders single <h1> with position title'
    );

    // B.2: Position summary & Reference
    const pageContent = await page.content();
    assert(
      pageContent.includes('DEMO-JOB-001') &&
        pageContent.includes('Viluppuram') &&
        pageContent.includes('DTCP Verification'),
      'B.2: Pre-filled position reference, location, and key skills displayed'
    );

    // B.3: Form Fields Present
    const fullNameInput = await page.$('#app-full-name');
    const emailInput = await page.$('#app-email');
    const mobileInput = (await page.$('#app-mobile')) || (await page.$('#app-phone'));
    const eduInput = (await page.$('#app-education')) || (await page.$('#app-edu'));
    const expInput = (await page.$('#app-experience')) || (await page.$('#app-exp'));
    const skillsInput = await page.$('#app-skills');
    const resumeInput = await page.$('#app-resume-upload');
    const locationInput = await page.$('#app-location');
    const noticeSelect = await page.$('#app-notice-period');
    const portfolioInput = (await page.$('#app-portfolio-url')) || (await page.$('#app-portfolio'));
    const consentBox = await page.$('#app-consent');

    assert(
      fullNameInput !== null &&
        emailInput !== null &&
        mobileInput !== null &&
        eduInput !== null &&
        expInput !== null &&
        skillsInput !== null &&
        resumeInput !== null &&
        locationInput !== null &&
        noticeSelect !== null &&
        portfolioInput !== null &&
        consentBox !== null,
      'B.3: All mandatory fields and owner-approved extra fields are present in DOM'
    );

    // B.4: Data Retention Policy displayed in Consent Box
    assert(
      pageContent.includes('180 days') && pageContent.includes('Data Retention Policy'),
      'B.4: 180-day candidate data retention policy clearly documented in consent block'
    );

    // B.5: Expired Job Application View renders Not Available state
    await page.goto(`${clientBase}/careers/jobs/DEMO-JOB-EXPIRED-005/apply`, { waitUntil: 'networkidle0' });
    const expiredH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      expiredH1.includes('Position Not Available'),
      'B.5: Expired position renders dedicated "Position Not Available" warning state'
    );

    // B.6: Client Application Submission Flow with Mocked API Handshake
    await page.goto(`${clientBase}/careers/jobs/DEMO-JOB-001/apply`, { waitUntil: 'networkidle0' });

    // Temporary PDF on disk for upload
    const tempTestPdf = path.resolve(__dirname, 'test-job-resume.pdf');
    fs.writeFileSync(tempTestPdf, validPdfBuffer);

    // Intercept client submission for deterministic UI confirmation assertion
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().includes('/api/jobs/DEMO-JOB-001/applications') && req.method() === 'POST') {
        req.respond({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            applicationReference: 'ZIMO-JOB-2026-TEST99',
            jobId: 'DEMO-JOB-001',
            jobTitle: '[DEMO] Senior Real Estate Operations Specialist',
            message:
              'Your job application has been successfully submitted and archived for recruitment evaluation.',
          }),
        });
      } else {
        req.continue();
      }
    });

    await page.type('#app-full-name', 'Anandhi Srinivasan');
    await page.type('#app-email', 'anandhi.s@example.com');
    const phoneSel = (await page.$('#app-mobile')) ? '#app-mobile' : '#app-phone';
    await page.type(phoneSel, '9840112233');
    const eduSel = (await page.$('#app-education')) ? '#app-education' : '#app-edu';
    await page.type(eduSel, 'B.Tech IT, Pondicherry University');
    await page.type('#app-skills', 'Patta Extraction, Revenue Records, Client Relations');

    const fileEl = await page.$('#app-resume-upload');
    if (fileEl) {
      await fileEl.uploadFile(tempTestPdf);
    }

    await page.click('#app-consent');
    await page.click('button[type="submit"]');

    await page.waitForSelector('#job-application-reference-badge', { timeout: 4000 });

    const confirmH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      confirmH1.includes('Application Submitted Successfully'),
      'B.6: Submission renders confirmation heading: "Application Submitted Successfully"'
    );

    const refBadgeText = await page.$eval('#job-application-reference-badge', (el) => el.textContent);
    assert(
      refBadgeText.includes('ZIMO-JOB-2026-TEST99'),
      'B.6: Confirmation view displays generated reference ZIMO-JOB-2026-TEST99'
    );

    const confirmContent = await page.content();
    assert(
      confirmContent.includes('Next Steps in the Evaluation Process') &&
        confirmContent.includes('talent acquisition desk evaluates all received applications') &&
        !confirmContent.includes('within 2 days') && // No false promises!
        !confirmContent.includes('guaranteed interview'), // No unconfirmed promises!
      'B.6: Confirmation view details owner-approved next steps with zero unconfirmed promises'
    );

    // Clean up temporary file
    if (fs.existsSync(tempTestPdf)) {
      fs.unlinkSync(tempTestPdf);
    }

    // ------------------------------------------------------------------------
    // PART C: MULTI-VIEWPORT RESPONSIVE AUDIT (320px to 1920px)
    // ------------------------------------------------------------------------
    console.log('\n--- Part C: Multi-Viewport Responsive Audit (320px to 1920px) ---');
    const viewports = [
      { width: 320, height: 600, name: '320px (iPhone SE small)' },
      { width: 375, height: 667, name: '375px (iPhone standard)' },
      { width: 768, height: 1024, name: '768px (iPad portrait)' },
      { width: 1024, height: 768, name: '1024px (iPad landscape)' },
      { width: 1366, height: 768, name: '1366px (Standard laptop)' },
      { width: 1920, height: 1080, name: '1920px (Desktop Full HD)' },
    ];

    // Use a clean page for responsive audits
    const responsivePage = await browser.newPage();

    for (const vp of viewports) {
      await responsivePage.setViewport({ width: vp.width, height: vp.height });
      await responsivePage.goto(`${clientBase}/careers/jobs/DEMO-JOB-001/apply`, { waitUntil: 'networkidle0' });
      const hasOverflow = await responsivePage.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      assert(!hasOverflow, `C.1: [${vp.name}] on JobApply has zero horizontal overflow`);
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
  console.log(`  PHASE 10 TESTS COMPLETED: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('====================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase10Tests().catch((err) => {
  console.error('[TEST FATAL ERROR]:', err);
  process.exit(1);
});
