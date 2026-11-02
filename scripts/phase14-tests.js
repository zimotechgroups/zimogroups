/**
 * PHASE 14 VERIFICATION TEST SUITE
 * 
 * Verifies all criteria for Phase 14: Contact and Notifications:
 * 1. /contact form validation and persistence before success reporting.
 * 2. Contact inquiry unique reference generation (ZIMO-CONT-YYYY-XXXXXX).
 * 3. Malformed input handling (missing fields, invalid email, invalid phone, consent rejection).
 * 4. Honeypot spam defense (bot submissions rejected with HTTP 400).
 * 5. Email header injection defense (CR/LF character stripping and sanitization).
 * 6. Data minimization in notifications (zero phone, zero applicant PII, dashboard link only).
 * 7. Provider failure resilience (saved submission preserved, HTTP 201 returned, notificationStatus: 'failed').
 * 8. Notifications disabled handling (saved submission preserved, notificationStatus: 'disabled').
 * 9. Unified NotificationService dispatch across all 5 canonical events:
 *    - new_job_application
 *    - new_internship_application
 *    - new_property_enquiry
 *    - new_contact_enquiry
 *    - new_project_enquiry
 * 10. Rate limiting on /api/contact (5 requests allowed, 6th rejected with 429).
 * 11. Frontend /contact page accessibility and anti-fabrication placeholders ([OWNER TO CONFIRM]).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✓ ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    failed++;
  }
}

async function runPhase14Tests() {
  console.log('\n======================================================');
  console.log('   PHASE 14 VERIFICATION TEST SUITE (Contact & Notifications)');
  console.log('======================================================\n');

  process.env.NODE_ENV = 'test';

  // Import services and stores
  const { notificationService, sanitizeEmailHeader, detectHeaderInjection } = await import(
    '../server/dist/services/notificationService.js'
  );
  const { contactStore } = await import('../server/dist/data/contactStore.js');
  const { resetRateLimits } = await import('../server/dist/routes/propertiesRoutes.js');
  const { default: app } = await import('../server/dist/server.js');

  const testPort = 5067;
  const server = app.listen(testPort);
  const baseUrl = `http://localhost:${testPort}`;

  try {
    // ----------------------------------------------------
    // 1. Contact Form Persistence & Unique Reference
    // ----------------------------------------------------
    console.log('1. Contact Inquiry Persistence & Reference Generation:');
    resetRateLimits();
    notificationService.clearSentNotifications();
    notificationService.resetTestingConfig();
    await contactStore.clear();

    const validSubmission = {
      fullName: 'Venkatesan Sundaram',
      email: 'venkatesan.s@example.com',
      phone: '9840123456',
      subject: 'Inquiry regarding commercial property brokerage',
      divisionInterest: 'ZIMO Estate',
      message: 'Looking for warehouse space in Panruti or Viluppuram.',
      consent: true,
      faxNumber: '',
    };

    const res1 = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validSubmission),
    });

    const data1 = await res1.json();
    assert(res1.status === 201, 'Valid contact inquiry returns HTTP 201 Created');
    assert(data1.success === true, 'Response indicates success: true');
    assert(typeof data1.reference === 'string', 'Returns string reference ID');
    assert(
      /^ZIMO-CONT-\d{4}-[A-Z0-9]{6}$/.test(data1.reference),
      `Reference matches expected format ZIMO-CONT-YYYY-XXXXXX (Got: ${data1.reference})`
    );
    assert(data1.notificationStatus === 'sent', 'Reports notificationStatus: "sent" in active mock mode');

    // Verify stored in repository
    const storedRecord = await contactStore.findById(data1.reference);
    assert(!!storedRecord, 'Inquiry record is persisted in repository');
    assert(storedRecord?.fullName === 'Venkatesan Sundaram', 'Stored record preserves sender name');
    assert(storedRecord?.status === 'New', 'Stored record initial status is "New"');
    assert(storedRecord?.notificationStatus === 'sent', 'Stored record records notificationStatus: "sent"');

    // ----------------------------------------------------
    // 2. Malformed Input Validation & Consent Rejection
    // ----------------------------------------------------
    console.log('\n2. Input Validation & Mandatory Consent:');
    resetRateLimits();

    // Missing required fields
    const resMissing = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: '',
        email: 'bad',
        subject: '',
        message: 'short',
      }),
    });
    const dataMissing = await resMissing.json();
    assert(resMissing.status === 400, 'Missing mandatory fields returns HTTP 400 Bad Request');
    assert(dataMissing.success === false, 'Response indicates success: false');
    assert(Array.isArray(dataMissing.issues), 'Response contains structured validation issues');

    // Invalid email format
    const resBadEmail = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validSubmission,
        email: 'not-an-email-address',
      }),
    });
    assert(resBadEmail.status === 400, 'Invalid email format rejected with HTTP 400');

    // Explicit consent rejection (consent: false)
    const resNoConsent = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validSubmission,
        consent: false,
      }),
    });
    const dataNoConsent = await resNoConsent.json();
    assert(resNoConsent.status === 400, 'Submission with consent=false rejected with HTTP 400');
    assert(
      dataNoConsent.issues?.some((i) => i.message.includes('consent')),
      'Validation issue explicitly states consent requirement'
    );

    // ----------------------------------------------------
    // 3. Honeypot Spam Defense
    // ----------------------------------------------------
    console.log('\n3. Honeypot Spam Defense:');
    resetRateLimits();

    const resHoneypot = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validSubmission,
        faxNumber: 'http://spambot-link.ru/payload',
      }),
    });
    const dataHoneypot = await resHoneypot.json();
    assert(resHoneypot.status === 400, 'Non-empty honeypot field rejected with HTTP 400');
    assert(
      dataHoneypot.issues?.some((i) => i.message.includes('honeypot') || i.message.includes('Bot')),
      'Error message identifies bot activity or honeypot trigger'
    );

    // Alternative honeypot field name
    const resHoneypot2 = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validSubmission,
        honeypot: 'Automated spammer content',
      }),
    });
    assert(resHoneypot2.status === 400, 'Alternative honeypot parameter rejected with HTTP 400');

    // ----------------------------------------------------
    // 4. Header Injection Defense
    // ----------------------------------------------------
    console.log('\n4. Email Header Injection Protection:');

    const maliciousHeader = 'Inquiry Title\r\nBcc: evil@attacker.com\r\nSubject: Spoofed';
    assert(detectHeaderInjection(maliciousHeader) === true, 'detectHeaderInjection flags CR/LF in string');

    const sanitizedHeader = sanitizeEmailHeader(maliciousHeader);
    assert(
      !sanitizedHeader.includes('\r') && !sanitizedHeader.includes('\n'),
      'sanitizeEmailHeader cleanly strips all CR and LF characters'
    );
    assert(
      sanitizedHeader === 'Inquiry Title Bcc: evil@attacker.com Subject: Spoofed',
      'Sanitized string flattens multiline injection into single safe string'
    );

    const cleanHeader = 'Standard Clean Subject';
    assert(detectHeaderInjection(cleanHeader) === false, 'detectHeaderInjection returns false for clean input');
    assert(sanitizeEmailHeader(cleanHeader) === cleanHeader, 'Clean header remains unchanged');

    // ----------------------------------------------------
    // 5. Data Minimization in Notifications
    // ----------------------------------------------------
    console.log('\n5. Data Minimization & Privacy in Outbound Notifications:');

    const lastNotif = notificationService.getLastNotification();
    assert(!!lastNotif, 'Dispatched notification is captured in testing inbox');
    assert(lastNotif?.event === 'new_contact_enquiry', 'Notification event is "new_contact_enquiry"');
    assert(lastNotif?.referenceId === data1.reference, 'Notification contains the exact Reference ID');
    assert(
      lastNotif?.textBody.includes(data1.reference),
      'Notification body includes the reference identifier'
    );
    assert(
      lastNotif?.textBody.includes('/admin/enquiries'),
      'Notification body provides link to authenticated admin dashboard'
    );
    assert(
      !lastNotif?.textBody.includes('9840123456'),
      'DATA MINIMIZATION: Sender phone number is STRICTLY OMITTED from notification email'
    );
    assert(
      !lastNotif?.textBody.includes('Looking for warehouse space in Panruti or Viluppuram.'),
      'DATA MINIMIZATION: Full inquiry message text is OMITTED from email body'
    );
    assert(
      lastNotif?.textBody.includes('DATA PROTECTION ADVISORY'),
      'Notification includes official Data Protection Advisory notice'
    );

    // ----------------------------------------------------
    // 6. Provider Failure Resilience
    // ----------------------------------------------------
    console.log('\n6. Provider Failure Resilience (Non-Blocking Submission):');
    resetRateLimits();

    // Enable failure simulation
    notificationService.simulateFailure(true);

    const resFailure = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Fail Safe Applicant',
        email: 'failsafe@example.com',
        phone: '9840000000',
        subject: 'Testing resilience against SMTP failure',
        divisionInterest: 'General',
        message: 'This inquiry must be saved even if the email service goes down.',
        consent: true,
      }),
    });

    const dataFailure = await resFailure.json();
    assert(resFailure.status === 201, 'Inquiry still succeeds with HTTP 201 when email provider fails');
    assert(dataFailure.success === true, 'Response confirms inquiry registration');
    assert(typeof dataFailure.reference === 'string', 'Generates valid reference ID despite provider failure');
    assert(dataFailure.notificationStatus === 'failed', 'Truth in delivery: reports notificationStatus: "failed"');

    // Verify persisted in DB despite email failure
    const failRecord = await contactStore.findById(dataFailure.reference);
    assert(!!failRecord, 'Inquiry is successfully saved in database when email provider fails');
    assert(failRecord?.notificationStatus === 'failed', 'Database record marks notificationStatus: "failed"');

    // Reset failure simulation
    notificationService.simulateFailure(false);

    // ----------------------------------------------------
    // 7. Notifications Disabled State
    // ----------------------------------------------------
    console.log('\n7. Truth-in-Delivery When Notifications Are Disabled:');
    resetRateLimits();

    notificationService.setEmailEnabled(false);

    const resDisabled = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Disabled Flag Tester',
        email: 'disabled@example.com',
        phone: '9840111111',
        subject: 'Notification flag disabled inquiry',
        divisionInterest: 'Careers',
        message: 'Inquiry when ENABLE_EMAIL_NOTIFICATIONS is false.',
        consent: true,
      }),
    });

    const dataDisabled = await resDisabled.json();
    assert(resDisabled.status === 201, 'Returns HTTP 201 when notifications are disabled');
    assert(dataDisabled.notificationStatus === 'disabled', 'Accurately reports notificationStatus: "disabled"');

    const disabledRecord = await contactStore.findById(dataDisabled.reference);
    assert(!!disabledRecord, 'Record is saved when notifications are disabled');
    assert(disabledRecord?.notificationStatus === 'disabled', 'Record stores notificationStatus: "disabled"');

    // Re-enable notifications
    notificationService.setEmailEnabled(true);

    // ----------------------------------------------------
    // 8. Shared NotificationService Across All 5 Events
    // ----------------------------------------------------
    console.log('\n8. Unified Notification Engine (All 5 Events Tested):');
    notificationService.clearSentNotifications();

    // Event 1: new_job_application
    const jobRes = await notificationService.sendNotification({
      event: 'new_job_application',
      referenceId: 'ZIMO-JOB-2026-A1B2C3',
      division: 'ZIMO Estate',
      metadata: { jobTitle: 'Senior Commercial Surveyor' },
    });
    assert(jobRes.success === true && jobRes.status === 'sent', 'Dispatches "new_job_application" event');
    const jobNotif = notificationService.getLastNotification();
    assert(
      jobNotif?.textBody.includes('ZIMO-JOB-2026-A1B2C3') && jobNotif?.textBody.includes('/hr/applications'),
      'Job notification contains Reference ID and /hr/applications dashboard link'
    );

    // Event 2: new_internship_application
    const intRes = await notificationService.sendNotification({
      event: 'new_internship_application',
      referenceId: 'INT-APP-2026-D4E5F6',
      division: 'ZIMO Networks',
      metadata: { roleTitle: 'Network Engineering Intern' },
    });
    assert(intRes.success === true && intRes.status === 'sent', 'Dispatches "new_internship_application" event');
    const intNotif = notificationService.getLastNotification();
    assert(
      intNotif?.textBody.includes('INT-APP-2026-D4E5F6') && intNotif?.textBody.includes('/hr/applications'),
      'Internship notification contains Reference ID and /hr/applications link'
    );

    // Event 3: new_property_enquiry
    const propRes = await notificationService.sendNotification({
      event: 'new_property_enquiry',
      referenceId: 'ENQ-2026-999001',
      division: 'ZIMO Estate',
      metadata: { propertyId: 'PROP-001', propertyLocation: 'Viluppuram' },
    });
    assert(propRes.success === true && propRes.status === 'sent', 'Dispatches "new_property_enquiry" event');
    const propNotif = notificationService.getLastNotification();
    assert(
      propNotif?.textBody.includes('ENQ-2026-999001') && propNotif?.textBody.includes('/admin/estate'),
      'Property enquiry notification contains Reference ID and /admin/estate link'
    );

    // Event 4: new_contact_enquiry
    const contRes = await notificationService.sendNotification({
      event: 'new_contact_enquiry',
      referenceId: 'ZIMO-CONT-2026-888002',
      division: 'Corporate Secretariat',
      metadata: { subject: 'Board Inquiry' },
    });
    assert(contRes.success === true && contRes.status === 'sent', 'Dispatches "new_contact_enquiry" event');
    const contNotif = notificationService.getLastNotification();
    assert(
      contNotif?.textBody.includes('ZIMO-CONT-2026-888002') && contNotif?.textBody.includes('/admin/enquiries'),
      'Contact enquiry notification contains Reference ID and /admin/enquiries link'
    );

    // Event 5: new_project_enquiry
    const projRes = await notificationService.sendNotification({
      event: 'new_project_enquiry',
      referenceId: 'NET-ENQ-2026-777003',
      division: 'ZIMO Networks',
      metadata: { serviceCategory: 'Fiber Infrastructure' },
    });
    assert(projRes.success === true && projRes.status === 'sent', 'Dispatches "new_project_enquiry" event');
    const projNotif = notificationService.getLastNotification();
    assert(
      projNotif?.textBody.includes('NET-ENQ-2026-777003') && projNotif?.textBody.includes('/admin/networks'),
      'Project enquiry notification contains Reference ID and /admin/networks link'
    );

    assert(
      notificationService.getSentNotifications().length === 5,
      'Exactly 5 notifications dispatched across the 5 canonical event triggers'
    );

    // ----------------------------------------------------
    // 9. Public Rate Limiting on Contact Endpoint
    // ----------------------------------------------------
    console.log('\n9. Public Form Rate Limiting:');
    resetRateLimits();

    // 5 allowed submissions, 6th rejected
    for (let i = 1; i <= 5; i++) {
      const rlRes = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '198.51.100.42',
        },
        body: JSON.stringify({
          fullName: `Rate Tester ${i}`,
          email: `ratetest${i}@example.com`,
          subject: 'Rate limit test',
          divisionInterest: 'General',
          message: 'Testing rate limit threshold',
          consent: true,
        }),
      });
      assert(rlRes.status === 201, `Submission ${i}/5 accepted under rate limit threshold`);
    }

    const rlBlocked = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '198.51.100.42',
      },
      body: JSON.stringify({
        fullName: 'Rate Tester Blocked',
        email: 'blocked@example.com',
        subject: 'Rate limit test over limit',
        divisionInterest: 'General',
        message: 'This 6th submission should be rejected',
        consent: true,
      }),
    });
    assert(rlBlocked.status === 429, '6th submission from same IP triggers HTTP 429 Too Many Requests');

    // ----------------------------------------------------
    // 10. Frontend Component Inspection & Owner Placeholders
    // ----------------------------------------------------
    console.log('\n10. Frontend Component Architecture & Owner Placeholders:');

    const contactPath = path.resolve(__dirname, '../client/src/pages/Contact.tsx');
    const contactCode = fs.readFileSync(contactPath, 'utf8');

    // Check single H1
    const h1Matches = contactCode.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g);
    assert(h1Matches?.length === 1, 'Contact page contains exactly one <h1> element');
    assert(h1Matches?.[0].includes('Contact ZIMO Groups'), '<h1> title is "Contact ZIMO Groups"');

    // Check Honeypot presence in JSX
    assert(
      contactCode.includes('name="faxNumber"') || contactCode.includes('hp_fax'),
      'DOM contains hidden honeypot spam protection input'
    );

    // Check Privacy Consent checkbox presence
    assert(
      contactCode.includes('contact-consent') && contactCode.includes('/privacy'),
      'Contact form includes mandatory Privacy Notice consent checkbox linked to /privacy'
    );

    // Check Reference ID rendered on success
    assert(
      contactCode.includes('referenceId') && contactCode.includes('Inquiry Successfully Registered'),
      'Confirmation view displays generated Reference ID and registration confirmation'
    );

    // Check Owner-approved placeholders
    assert(
      contactCode.includes('[OWNER TO CONFIRM: Official Corporate LinkedIn Profile]'),
      'LinkedIn social link shows [OWNER TO CONFIRM] placeholder'
    );
    assert(
      contactCode.includes('[OWNER TO CONFIRM: Official Corporate X / Twitter Profile]'),
      'X / Twitter social link shows [OWNER TO CONFIRM] placeholder'
    );
    assert(
      contactCode.includes('[OWNER TO CONFIRM: Official Corporate Media Desk]'),
      'Media social link shows [OWNER TO CONFIRM] placeholder'
    );

    // Check docs/notifications.md exists
    const docsPath = path.resolve(__dirname, '../docs/notifications.md');
    assert(fs.existsSync(docsPath), 'Documentation /docs/notifications.md exists');
    const docsContent = fs.readFileSync(docsPath, 'utf8');
    assert(docsContent.includes('new_job_application'), 'Docs detail all 5 canonical notification events');
    assert(docsContent.includes('Data Minimization'), 'Docs detail privacy and data minimization policies');
    assert(docsContent.includes('Anti-Header Injection'), 'Docs detail header injection mitigation');

  } finally {
    server.close();
  }

  console.log('\n======================================================');
  console.log(`PHASE 14 TESTS SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runPhase14Tests().catch((err) => {
  console.error('Fatal error during Phase 14 test execution:', err);
  process.exit(1);
});
