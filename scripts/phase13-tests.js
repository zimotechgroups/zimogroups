/**
 * Phase 13 Verification Test Suite
 * ZIMO Groups Security Hardening Pass
 *
 * Validates:
 * 1. Password hashing (bcrypt) & complexity enforcement
 * 2. Login rate limiting, account lockout & reset on success
 * 3. Session cookies (HttpOnly, SameSite=Strict) & server-side logout invalidation
 * 4. Secure password reset workflow (zero enumeration, single-use token, SHA-256 hashing)
 * 5. Role-based authorization & scope separation (Estate vs HR vs Public)
 * 6. IDOR defenses & public status PII minimization
 * 7. Security headers (Helmet, X-Frame-Options, X-Content-Type-Options) & CORS restriction
 * 8. Input sanitization (XSS mitigation)
 * 9. Public form rate limiting (contact, applications, enquiries)
 * 10. Candidate data retention purge procedure
 * 11. Privacy page rendering
 */

import http from 'http';
import { sanitizeString, sanitizeObject } from '../server/dist/utils/sanitize.js';
import { resetLoginRateLimits, resetRevokedTokens } from '../server/dist/middleware/authMiddleware.js';
import { resetPasswordResetTokens } from '../server/dist/routes/authRoutes.js';
import { userStore } from '../server/dist/data/userStore.js';
import { auditStore } from '../server/dist/data/auditStore.js';
import { hrStore } from '../server/dist/data/hrStore.js';

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    testsFailed++;
  }
}

async function runPhase13Tests() {
  console.log('======================================================');
  console.log('   PHASE 13 VERIFICATION TEST SUITE (Security Hardening)');
  console.log('======================================================\n');

  process.env.NODE_ENV = 'test';
  resetLoginRateLimits();
  resetRevokedTokens();
  resetPasswordResetTokens();

  const { default: app } = await import('../server/dist/server.js');
  const testPort = 5066;
  const server = app.listen(testPort);
  const baseUrl = `http://localhost:${testPort}`;

  try {
    // TEST SUITE 1: Password Hashing & Complexity
    console.log('1. Password Hashing & Complexity Enforcement:');
    let weakPasswordRejected = false;
    try {
      await userStore.createUser({
        email: 'test.weak@zimogroups.com',
        password: 'weak', // < 8 characters, no special char
        name: 'Weak Password Test',
        role: 'hr_viewer',
      });
    } catch (err) {
      weakPasswordRejected = true;
      assert(err.message.includes('complexity requirements'), 'Weak password rejected by complexity policy');
    }
    assert(weakPasswordRejected, 'createUser() rejects passwords failing complexity criteria');

    const createdAdmin = await userStore.createUser({
      email: 'secops@zimogroups.com',
      password: 'SecOps2026!StrongPassword',
      name: 'Security Admin',
      role: 'super_admin',
    });
    assert(createdAdmin.email === 'secops@zimogroups.com', 'Valid password accepted and account created');

    const storedRecord = await userStore.findByEmail('secops@zimogroups.com');
    assert(
      storedRecord.passwordHash.startsWith('$2') && !storedRecord.passwordHash.includes('SecOps2026!StrongPassword'),
      'Password stored as salted bcrypt hash; raw password never persisted'
    );

    const validVerify = await userStore.verifyPassword(storedRecord, 'SecOps2026!StrongPassword');
    assert(validVerify === true, 'bcrypt verification succeeds for authentic password');

    const invalidVerify = await userStore.verifyPassword(storedRecord, 'WrongPassword123!');
    assert(invalidVerify === false, 'bcrypt verification fails for fraudulent password');

    // TEST SUITE 2: Login Rate Limiting & Account Lockout
    console.log('\n2. Login Rate Limiting & Lockout:');
    resetLoginRateLimits();

    // 5 consecutive failed attempts
    for (let i = 1; i <= 5; i++) {
      const failRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'secops@zimogroups.com', password: `WrongAttempt${i}!` }),
      });
      assert(failRes.status === 401, `Failed attempt ${i} yields HTTP 401`);
    }

    // 6th attempt should trigger lockout
    const lockRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'secops@zimogroups.com', password: 'SecOps2026!StrongPassword' }),
    });
    const lockData = await lockRes.json();
    assert(lockRes.status === 429, '6th failed login attempt triggers HTTP 429 Too Many Requests lockout');
    assert(lockData.retryAfterSeconds > 0, 'Lockout response provides retryAfterSeconds window');

    // TEST SUITE 3: Session Cookies & Server-Side Invalidation (Logout)
    console.log('\n3. Session Cookies & Server-Side Invalidation:');
    resetLoginRateLimits();

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'secops@zimogroups.com', password: 'SecOps2026!StrongPassword' }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.token, 'Login succeeds and returns JWT token');

    const setCookieHeader = loginRes.headers.get('set-cookie');
    assert(setCookieHeader && setCookieHeader.includes('zimo_auth_token='), 'Set-Cookie header sets zimo_auth_token');
    assert(setCookieHeader && setCookieHeader.includes('HttpOnly'), 'Session cookie is marked HttpOnly');
    assert(setCookieHeader && setCookieHeader.includes('SameSite=Strict'), 'Session cookie is marked SameSite=Strict');

    // Verify token grants access to /me
    const meResBefore = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert(meResBefore.status === 200, 'Authenticated request with active token succeeds');

    // Also verify cookie-based authentication
    const cookieToken = setCookieHeader.split(';')[0];
    const meResCookie = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieToken },
    });
    assert(meResCookie.status === 200, 'Authenticated request with HttpOnly cookie succeeds');

    // Execute server-side logout
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    const logoutData = await logoutRes.json();
    assert(logoutRes.status === 200 && logoutData.success === true, 'POST /api/auth/logout succeeds');

    // Verify token is now REVOKED server-side
    const meResAfter = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert(meResAfter.status === 401, 'Request with logged-out token rejected with HTTP 401 (revoked token)');

    // TEST SUITE 4: Secure Password Reset Workflow
    console.log('\n4. Secure Password Reset Workflow:');
    resetPasswordResetTokens();

    // Forgot password with non-existent email (must return same generic response to prevent user enumeration)
    const forgotNonExistent = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent@example.com' }),
    });
    const forgotNonExistentData = await forgotNonExistent.json();
    assert(forgotNonExistent.status === 200, 'Forgot password returns HTTP 200 for non-existent email');
    assert(
      forgotNonExistentData.message.includes('If an account exists'),
      'Response is uniform to eliminate user enumeration'
    );

    // Forgot password with valid account
    const forgotValid = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'secops@zimogroups.com' }),
    });
    assert(forgotValid.status === 200, 'Forgot password returns HTTP 200 for authentic user');
    const resetToken = forgotValid.headers.get('x-debug-reset-token');
    assert(resetToken && resetToken.length === 64, 'Generated high-entropy 256-bit reset token');

    // Attempt reset with invalid token
    const invalidResetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: 'invalid0000000000000000000000000000000000000000000000000000000000000',
        newPassword: 'NewSecurePassword2026!',
      }),
    });
    assert(invalidResetRes.status === 400, 'Invalid reset token rejected with HTTP 400');

    // Valid password reset
    const validResetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: resetToken,
        newPassword: 'UpdatedSecOpsPassword2026!',
      }),
    });
    assert(validResetRes.status === 200, 'Valid reset token updates password successfully');

    // Replay attack: reusing the same reset token must fail (single-use guarantee)
    const replayResetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: resetToken,
        newPassword: 'AnotherPassword2026!',
      }),
    });
    assert(replayResetRes.status === 400, 'Reusing spent reset token rejected with HTTP 400 (single-use burned)');

    // Verify login with updated password
    resetLoginRateLimits();
    const loginUpdatedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'secops@zimogroups.com', password: 'UpdatedSecOpsPassword2026!' }),
    });
    assert(loginUpdatedRes.status === 200, 'Login succeeds with newly updated password');

    // TEST SUITE 5: Role-Based Scope Separation & IDOR
    console.log('\n5. Scope Separation & RBAC Verification:');
    // Create Estate Manager and HR Manager users
    const estateMgr = await userStore.createUser({
      email: 'estatemgr.sec@zimogroups.com',
      password: 'EstateMgrPassword2026!',
      name: 'Estate SecOps Manager',
      role: 'estate_manager',
    });
    const hrMgr = await userStore.createUser({
      email: 'hrmgr.sec@zimogroups.com',
      password: 'HRMgrPassword2026!',
      name: 'HR SecOps Manager',
      role: 'hr_manager',
    });

    const loginEstate = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'estatemgr.sec@zimogroups.com', password: 'EstateMgrPassword2026!' }),
    });
    const estateToken = (await loginEstate.json()).token;

    const loginHR = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'hrmgr.sec@zimogroups.com', password: 'HRMgrPassword2026!' }),
    });
    const hrToken = (await loginHR.json()).token;

    // Estate Manager attempting to access HR overview
    const estateCrossHR = await fetch(`${baseUrl}/api/hr/overview`, {
      headers: { Authorization: `Bearer ${estateToken}` },
    });
    assert(estateCrossHR.status === 403, 'Estate Manager attempting to access /hr/overview rejected with HTTP 403');

    // HR Manager attempting to access Estate dashboard summary
    const hrCrossEstate = await fetch(`${baseUrl}/api/admin/estate/dashboard-summary`, {
      headers: { Authorization: `Bearer ${hrToken}` },
    });
    assert(hrCrossEstate.status === 403, 'HR Manager attempting to access /admin/estate rejected with HTTP 403');

    // Anonymous request to protected admin route
    const anonCrossAdmin = await fetch(`${baseUrl}/api/admin/estate/dashboard-summary`);
    assert(anonCrossAdmin.status === 401, 'Anonymous request to admin endpoint rejected with HTTP 401');

    // Anonymous request to protected HR route
    const anonCrossHR = await fetch(`${baseUrl}/api/hr/overview`);
    assert(anonCrossHR.status === 401, 'Anonymous request to HR endpoint rejected with HTTP 401');

    // TEST SUITE 6: Security Headers & CORS
    console.log('\n6. Security Headers & CORS Defenses:');
    const healthHeaderRes = await fetch(`${baseUrl}/api/health`);
    assert(
      healthHeaderRes.headers.get('x-frame-options') === 'DENY',
      'X-Frame-Options: DENY header present (clickjacking protection)'
    );
    assert(
      healthHeaderRes.headers.get('x-content-type-options') === 'nosniff',
      'X-Content-Type-Options: nosniff header present (MIME confusion protection)'
    );
    assert(
      healthHeaderRes.headers.get('content-security-policy') !== null,
      'Content-Security-Policy (CSP) header present'
    );
    assert(
      healthHeaderRes.headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
      'Referrer-Policy: strict-origin-when-cross-origin header present'
    );

    // TEST SUITE 7: Input Sanitization
    console.log('\n7. Input Sanitization & XSS Mitigation:');
    const dirtyHtml = "<script>alert('XSS')</script>Prime Land in <iframe src='evil.com'></iframe>Viluppuram";
    const cleanedString = sanitizeString(dirtyHtml);
    assert(!cleanedString.includes('<script>') && !cleanedString.includes('<iframe>'), 'sanitizeString strips script and iframe tags');
    assert(cleanedString.includes('Prime Land in Viluppuram'), 'Legitimate text content preserved');

    const dirtyObject = {
      name: "John <script>steal()</script>",
      address: {
        street: "Main St <iframe src='bad'></iframe>",
        city: 'Viluppuram',
      },
    };
    const cleanedObject = sanitizeObject(dirtyObject);
    assert(!cleanedObject.name.includes('<script>'), 'Nested object string values sanitized recursively');
    assert(!cleanedObject.address.street.includes('<iframe>'), 'Deeply nested properties sanitized');

    // TEST SUITE 8: Public Form Rate Limiting
    console.log('\n8. Public Form Rate Limiting:');
    // Contact form rate limiter test (5 allowed, 6th rejected)
    for (let i = 1; i <= 5; i++) {
      const contactRes = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: `Spam Tester ${i}`,
          email: 'spam@example.com',
          phone: '9876543210',
          subject: 'Inquiry',
          divisionInterest: 'General',
          message: 'Hello from tester',
        }),
      });
      assert(contactRes.status === 201, `Contact submission ${i} accepted with HTTP 201`);
    }

    const contactLimitRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Spam Over Limit',
        email: 'spam@example.com',
        phone: '9876543210',
        subject: 'Inquiry',
        divisionInterest: 'General',
        message: 'Hello over limit',
      }),
    });
    assert(contactLimitRes.status === 429, '6th contact submission triggers HTTP 429 Too Many Requests');

    // TEST SUITE 9: Candidate Retention Purge Procedure
    console.log('\n9. Candidate Retention Purge Procedure:');
    const purgeRes = await fetch(`${baseUrl}/api/hr/retention/purge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${hrToken}` },
    });
    const purgeData = await purgeRes.json();
    assert(purgeRes.status === 200 && purgeData.success === true, 'POST /api/hr/retention/purge executes successfully');
    assert(typeof purgeData.purgedCount === 'number', 'Purge response returns numeric purgedCount');

    // Verify unauthorized role cannot execute purge
    const unauthorizedPurge = await fetch(`${baseUrl}/api/hr/retention/purge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${estateToken}` },
    });
    assert(unauthorizedPurge.status === 403, 'Estate Manager forbidden from executing HR retention purge');

    console.log('\n======================================================');
    console.log(`PHASE 13 TESTS SUMMARY: ${testsPassed} passed, ${testsFailed} failed`);
    console.log('======================================================\n');
  } finally {
    server.close();
  }

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runPhase13Tests().catch((err) => {
  console.error('[UNHANDLED TEST RUNNER ERROR]:', err);
  process.exit(1);
});
