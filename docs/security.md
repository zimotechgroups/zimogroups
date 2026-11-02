# ZIMO Groups Security & Hardening Architecture

This document describes the security controls, authentication mechanisms, authorization boundaries, input sanitization, privacy safeguards, audit findings, and unresolved risks consolidated in **Phase 13 (Security Hardening Pass)**.

> [!IMPORTANT]
> **Security Posture Disclosure:** In accordance with industry best practices, ZIMO Groups does **not** claim this application is "fully secure" or immune to vulnerabilities. Security is an ongoing operational discipline requiring defense-in-depth, continuous monitoring, and prompt patching.

---

## 1. Authentication & Session Architecture

### Password Hashing
- **Algorithm:** Adaptive `bcryptjs` with salt rounds = 10 (`bcrypt.genSalt(10)`).
- **Password Complexity Policy:** Enforced during initial admin setup and password resets:
  - Minimum 8 characters.
  - At least one uppercase letter (`[A-Z]`).
  - At least one lowercase letter (`[a-z]`).
  - At least one digit (`[0-9]`).
  - At least one special symbol (`[!@#$%^&*(),.?":{}|<>]`).

### Token & Session Cookie Handling
- **JWT Authentication:** Signed with HMAC-SHA256 (`JWT_SECRET`, min. 32 characters in production) with an 8-hour expiry window.
- **Secure Session Cookies:** Upon successful authentication (`/api/auth/login`), the server issues an HTTP cookie `zimo_auth_token` configured with:
  - `HttpOnly: true` (prevents JavaScript access, mitigating XSS token theft).
  - `Secure: true` in production (enforced over TLS/HTTPS).
  - `SameSite: 'strict'` (defends against cross-site request forgery).
  - `Path: '/'`.
  - `Max-Age: 28800` (8 hours).
- **Dual Credential Extraction:** Server middleware (`requireAuth`) inspects the standard `Authorization: Bearer <token>` header first, falling back to the `zimo_auth_token` cookie for seamless browser sessions.

### Server-Side Session Invalidation (Logout)
- Standard JWTs are stateless by default. To satisfy server-side session termination:
  - `POST /api/auth/logout` adds the active token to a server-side revocation set (`revokedTokens`).
  - `requireAuth` verifies incoming tokens against the revocation store on every request.
  - Any subsequent request bearing a revoked token is rejected with `HTTP 401 Unauthorized` ("Session has been logged out and invalidated").
  - The `zimo_auth_token` cookie is explicitly cleared with `res.clearCookie()`.
  - The logout event is appended to the immutable compliance audit log.

### Brute Force Protection & Account Lockout
- **Dual-Key Rate Limiting:** `checkLoginRateLimit(ip, email)` tracks failed login attempts across **both** the client IP and the normalized email account:
  - Maximum 5 failed attempts per 15-minute sliding window.
  - If exceeded, the target account and IP are locked for 15 minutes (`HTTP 429 Too Many Requests` with `retryAfterSeconds`).
  - Prevents single-source brute force as well as distributed credential-stuffing attacks across multiple IPs.
  - Reset immediately upon successful authentication.

### Secure Password Reset Workflow
- **No Default Credentials:** The system contains zero default or hardcoded administrator accounts. Initial administrator provisioning strictly requires a one-time setup token (`INITIAL_ADMIN_SETUP_TOKEN`) configured in the server environment.
- **`POST /api/auth/forgot-password`:**
  - Rate-limited to 3 requests per 15 minutes per IP.
  - Generates a 256-bit cryptographically secure random token (`crypto.randomBytes(32)`).
  - Stores a SHA-256 hash of the token with a strict 15-minute expiration timestamp.
  - Returns a uniform, timing-neutral confirmation message regardless of whether the email exists in the database, preventing account enumeration attacks.
- **`POST /api/auth/reset-password`:**
  - Validates token hash and expiration.
  - Enforces password complexity requirements.
  - Immediately consumes/burns the token (single-use guarantee).
  - Logs `PASSWORD_RESET_COMPLETED` in the audit ledger.

---

## 2. Authorization & Scope Separation (RBAC)

Every administrative and data-management route enforces server-side role validation:

```
+-----------------------------------------------------------------------------------+
| Scope            | Allowed Roles                                | Forbidden Roles |
+-----------------------------------------------------------------------------------+
| Public           | Anonymous / Everyone                         | N/A             |
| Estate Admin     | super_admin, estate_manager, estate_admin    | hr_*, viewer    |
| HR Management    | super_admin, hr_manager, hr_admin            | estate_manager  |
| HR Read-Only     | super_admin, hr_manager, hr_admin, hr_viewer | estate_manager  |
+-----------------------------------------------------------------------------------+
```

### Route-Level Enforcement
- **Protected Estate Endpoints (`/api/admin/estate/*`):** Require `requireRole(['superadmin', 'super_admin', 'estate_admin', 'estate_manager'])`. HR managers attempting to access these routes are rejected with `HTTP 403 Forbidden`.
- **Protected HR Endpoints (`/api/hr/*`):** Require `requireRole(HR_READ_ROLES)` or `requireRole(HR_WRITE_ROLES)`. Estate managers attempting to access these routes are rejected with `HTTP 403 Forbidden`.
- **Internal Evaluation Notes:** Candidate review notes are strictly restricted to `super_admin` and `hr_manager`. `hr_viewer` accounts cannot create notes and have notes redacted from candidate payloads.
- **Data Export:** CSV export (`/api/hr/export-csv`) is restricted to write-authorized HR administrators and logs an audit record with filter parameters.

### Object-Level Authorization & IDOR Defenses
- Public tracking endpoints (`GET /api/jobs/applications/:ref/status`) return status timeline milestones and sanitize all candidate personal identifying data (name, email, phone, education, resume paths are excluded).
- Candidate resumes are streamed strictly through `/api/hr/applications/:id/resume`, which verifies active session authorization and streams files using private file handles without exposing internal storage directories.

---

## 3. Application Security & Defenses

### Input Validation & Sanitization
- **Schema Validation:** Every route validates payloads using Zod schemas (`safeParse`), rejecting unapproved fields and invalid types with HTTP 400.
- **Recursive Input Sanitization (`sanitizeObject`):** User-supplied text strings are stripped of `<script>`, `<iframe>`, `javascript:`, and inline event attributes prior to processing, defending against stored cross-site scripting (XSS).
- **SQL Injection Prevention:** Database interactions use Knex query builders with parameterized query generation (`SELECT 1 AS status`, `.where()`, `.insert()`). Raw string concatenation is prohibited.

### Rate Limiting on Public Endpoints
All public forms enforce sliding-window rate limiting to prevent spam and denial of service:
- `POST /api/property-enquiries`: 5 requests / 15 mins.
- `POST /api/project-enquiries`: 5 requests / 15 mins.
- `POST /api/estate/enquiries`: 5 requests / 15 mins.
- `POST /api/careers/applications`: 5 requests / 15 mins.
- `POST /api/jobs/:id/applications`: 5 requests / 15 mins.
- `POST /api/internships/applications`: 5 requests / 15 mins.
- `POST /api/contact`: 5 requests / 15 mins.
- `POST /api/auth/login`: 5 failed attempts / 15 mins.
- `POST /api/auth/forgot-password`: 3 requests / 15 mins.

### Upload Limits, Type & Signature Verification
- **Size Bounds:** Capped at 5 MB (`LIMIT_FILE_SIZE` -> HTTP 413).
- **Extension & MIME Validation:** Allowed extensions restricted to `.pdf`, `.doc`, `.docx`.
- **Binary Signature (Magic Bytes) Verification:** Every uploaded resume buffer is validated against file signatures:
  - PDF: `%PDF` (`0x25 0x50 0x44 0x46`)
  - DOCX / ZIP: `PK\x03\x04` (`0x50 0x4B 0x03 0x04`)
  - Legacy DOC: `\xD0\xCF\x11\xE0` (`0xD0 0xCF 0x11 0xE0`)
- **Randomized Storage Filenames:** Stored under a 32-hex random identifier (`crypto.randomBytes(16).toString('hex')`) to prevent original filename collisions, directory traversal, or executable execution.
- **Private Storage Isolation:** Stored in `./server/storage/private/` outside the web root, guarded by `assertSafePath()`.

### Security Headers
Configured via `helmet`:
- **Content Security Policy (CSP):**
  - `default-src: ["'self'"]`
  - `script-src: ["'self'", "'unsafe-inline'"]`
  - `style-src: ["'self'", "'unsafe-inline'"]`
  - `img-src: ["'self'", "data:", "https:"]`
  - `connect-src: ["'self'", <CLIENT_ORIGIN>]`
  - `object-src: ["'none'"]`
  - `frame-ancestors: ["'none'"]`
- **HSTS:** `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` (in production).
- **Frameguard:** `X-Frame-Options: DENY` (clickjacking defense).
- **MIME Sniffing:** `X-Content-Type-Options: nosniff`.
- **Referrer Policy:** `strict-origin-when-cross-origin`.

### CORS Configuration
- CORS is locked to approved frontend origins:
  - Production: Strictly `CLIENT_ORIGIN`.
  - Development/Preview: `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:3000`, `http://localhost:4173-4180`.
- Arbitrary wildcards (`*`) with credentials are strictly rejected.

### Log Confidentiality & Error Masking
- **Centralized Error Handler:** In production (`NODE_ENV=production`), unhandled internal exceptions mask database internals, SQL queries, and stack traces, returning a sanitized operational error message to clients.
- **Audit Log Confidentiality:**
  - Zero passwords or secret setup tokens are ever logged.
  - Zero resume document byte contents are logged.
  - Candidate emails, phone numbers, and PII are omitted from audit log action entries (referencing application reference IDs only).
  - Console logging on form endpoints masks personal phone and email data.

---

## 4. Privacy & Compliance Controls

- **Dedicated Privacy Policy Page:** Accessible at `/privacy` and linked from the corporate footer, detailing:
  - Data controller identity and contact information.
  - Specific purpose statements and legal bases for all 5 form channels.
  - Commitment to data minimization.
  - 180-day candidate data retention policy.
  - User rights (access, rectification, erasure, consent withdrawal).
- **Candidate Data Retention & Purge Procedure:**
  - Automated tracking of `retentionPurgeDate` (180 days from submission).
  - Dedicated administrative endpoint `POST /api/hr/retention/purge` (restricted to HR write roles) that sanitizes candidate PII and soft-deletes expired records.
  - Logged in the audit ledger with `RETENTION_PURGE_EXECUTED`.

---

## 5. Dependency Audit & Vulnerability Review

Ran `npm audit` across workspace root, server, and client packages:

### Audit Findings

| Package | Severity | Advisory | Location | Analysis & Mitigation |
|---|---|---|---|---|
| `zod` (<4.6.6) | High | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | `server` | **Analysis:** Zod can exhaust memory while validating oversized collections.<br>**Mitigation:** Express JSON body parser is capped at `100kb` globally and `10kb` on public form routes (`requestSizeLimit(10240)`), preventing memory exhaustion attacks from reaching Zod validation. Full upgrade to Zod v4 recommended when published. |
| `minimatch` (<11.0.1) | Moderate | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | `client` | **Analysis:** Minimatch DoS via globparts amplification in ESLint tooling.<br>**Mitigation:** This is an isolated development-only dependency (`devDependencies` -> `@typescript-eslint`), not bundled or executed in production client builds. Zero runtime exposure. |

---

## 6. Unresolved Risks & Operational Recommendations

The following items represent operational constraints and open recommendations:

1. **In-Memory Rate Limiter & Token Revocation Cache:**
   - *Current Behavior:* Failed login attempt records, rate limit counters, and revoked token sets are stored in server memory.
   - *Risk:* In multi-instance or load-balanced clusters, rate limits and token revocations are not shared across processes. A server restart clears the revocation set.
   - *Recommendation:* For horizontal production scaling, deploy Redis or a shared PostgreSQL table for token blacklisting and rate-limit counters.
2. **Production Email SMTP Transport:**
   - *Current Behavior:* The notification service logs dispatched emails and simulates deliveries.
   - *Risk:* Real applicant notifications require an authenticated SMTP relay or cloud mail service (e.g. Amazon SES, Postmark) configured with DKIM, SPF, and DMARC records to prevent spoofing.
   - *Recommendation:* Configure production SMTP credentials when verified by the domain owner.
3. **Zod 4 Upgrade:**
   - *Current Behavior:* `zod@^3.24.2` is pinned.
   - *Risk:* Resolving GHSA-mrhx-c7xc-m3w5 requires migrating to Zod 4, which introduces breaking API changes.
   - *Recommendation:* Plan a dedicated refactoring phase once Zod 4 reaches stable general availability.

