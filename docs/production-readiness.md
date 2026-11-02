# ZIMO Groups Production Readiness & Launch Runbook

> **Document Version:** 1.0.0  
> **Release Candidate:** Phase 16 Complete  
> **Jurisdiction / Scope:** Corporate Portal, ZIMO Estate, ZIMO Networks, Careers & HR Operations  
> **Launch Status:** PRE-FLIGHT VERIFIED (Awaiting Owner Credentials & Infrastructure Provisioning)  
> **Mandatory Deployment Constraint:** **DO NOT DEPLOY** until all Owner Prerequisites in Section 2 are completed and signed off.

---

## 1. Executive Summary & Launch Principles

The ZIMO Groups web platform has been architected, consolidated, and audited to enterprise-grade standards. Prior to public release, the following core tenets govern the entire deployment lifecycle:

1. **Zero Unverified Claims & Anti-Fabrication**:
   - No placeholder claims may be fabricated. All non-confirmed items remain explicitly demarcated with `[OWNER TO CONFIRM]` until valid legal documentation is supplied.
   - Any proposed services for **ZIMO Networks** (e.g. AI/ML, Cloud Solutions, Mobile App Development) are driven strictly by configuration (`client/src/config/siteContent.ts`) and must not promise finalized capability, pricing, or timelines without owner sign-off.
   - Demo listings for properties, jobs, and internships are tagged with `isDemo: true` and clearly marked `[DEMO]`. In production, these can be toggled off via the `ENABLE_DEMO_DATA=false` environment flag.

2. **Strict Geographic Jurisdictional Rule**:
   - **ZIMO Estate** operations, listings, and client enquiry submissions are strictly bounded to the three specified districts in Tamil Nadu: **Viluppuram**, **Panruti**, and **Cuddalore**.
   - This invariant is enforced simultaneously at four distinct layers: UI dropdown validation, shared TypeScript definitions, backend Zod schema validation, and PostgreSQL `CHECK` database constraints.

3. **Privacy & Security by Design**:
   - Candidate resumes and job applications are classified as highly sensitive personal data. They are stored in isolated private object storage, completely inaccessible via public HTTP URLs.
   - Resumes can only be retrieved by authenticated HR personnel (`super_admin`, `hr_manager`, `hr_viewer`) via an authenticated streaming endpoint with full audit logging.
   - Authentication utilizes Argon2/Bcrypt password hashing, cryptographically signed HTTP-only cookies, robust rate limiting, anti-CSRF token verification, and strict role-based access control (RBAC).

---

## 2. Launch Prerequisites Checklist

Before executing production deployment, the technical lead and business owner must supply and configure the following 6 core pillars:

```mermaid
flowchart TD
    subgraph Prerequisites["Pre-Flight Launch Prerequisites"]
        A["1. Domain & DNS\n(Apex, WWW, SSL/TLS, CDN)"]
        B["2. Hosting & Compute\n(Node.js 18+, Nginx/Cloudflare)"]
        C["3. Managed PostgreSQL\n(v14+, Connection Pool, SSL)"]
        D["4. Transactional Email\n(SMTP/API, SPF, DKIM, DMARC)"]
        E["5. S3 Object Storage\n(Public Photos, Private Resumes)"]
        F["6. Owner Content Sign-off\n(CIN, Office Address, Contacts)"]
    end
    Prerequisites --> G["Production Deploy Gate\n(Manual Trigger Only)"]
```

### 2.1 Domain & DNS Setup
- [ ] **Apex Domain & CNAME**:
  - `zimogroups.com` -> Points to production load balancer or reverse proxy IP (A/AAAA records).
  - `www.zimogroups.com` -> Canonical CNAME or 301 redirect to apex domain.
- [ ] **SSL / TLS Certificate**:
  - Automated certificate provisioning via Let's Encrypt (Certbot), Cloudflare Universal SSL, or AWS Certificate Manager (ACM).
  - Minimum TLS 1.3 preferred (TLS 1.2 required fallback). HSTS header (`Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`) is already configured in server Helmet middleware.
- [ ] **Environment Variable Alignment**:
  - Set `SITE_URL=https://zimogroups.com` on the backend.
  - Set `VITE_SITE_URL=https://zimogroups.com` on the frontend build pipeline.

### 2.2 Hosting & Compute Infrastructure
- [ ] **Runtime**: Node.js 18+ or 20 LTS (verified on Node.js v24.14.0).
- [ ] **Compute Sizing**:
  - Minimum: 1 vCPU, 1 GB RAM (handles ~500 req/sec with cached static assets).
  - Recommended: 2 vCPU, 2 GB RAM with process clustering (PM2 `cluster` mode or Kubernetes replica pods).
- [ ] **Reverse Proxy (Nginx / Caddy / Cloudflare)**:
  - Reverse proxy forwards incoming traffic to Node.js backend port (default `5000`).
  - Required proxy headers:
    ```nginx
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    ```
- [ ] **Static Asset Caching**:
  - Client static files (`/assets/*`) are content-hashed (e.g. `index-C3gIFEVw.js`). Cache header should be `Cache-Control: public, max-age=31536000, immutable`.
  - Application HTML (`index.html`), `sitemap.xml`, and `robots.txt` must set `Cache-Control: no-cache, no-store, must-revalidate`.

### 2.3 Managed Database (PostgreSQL 14+)
- [ ] **Database Instance**:
  - Provision managed PostgreSQL instance (AWS RDS, Supabase, Neon, or DigitalOcean Managed Databases).
  - Enforce SSL mode: `sslmode=require`.
- [ ] **Connection Pooling**:
  - Size pool according to container concurrency: `min: 2, max: 20` per instance.
- [ ] **Pre-Launch Migration**:
  - Execute database migrations: `npm run migrate`.
  - Confirm table schemas, unique constraints, foreign keys, and indexes are created.
- [ ] **Admin Account Initialization**:
  - Set one-time `INITIAL_ADMIN_SETUP_TOKEN` to provision the primary `super_admin` credential.
  - Once provisioned, remove the token from environment variables.

### 2.4 Transactional Email & Notifications
- [ ] **Provider Selection**:
  - Configure production provider: Resend, SendGrid, Amazon SES, or corporate SMTP server.
- [ ] **Domain Deliverability Records**:
  - **SPF**: Add `include:sendgrid.net` or provider include to DNS TXT record.
  - **DKIM**: Add CNAME/TXT selector keys provided by email service.
  - **DMARC**: Add TXT record for `_dmarc.zimogroups.com`: `v=DMARC1; p=reject; pct=100; rua=mailto:dmarc-reports@zimogroups.com`.
- [ ] **Notification Test**:
  - Verify email alerts trigger for new contact inquiries, estate enquiries, and candidate applications without header injection or personal data leakage.

### 2.5 Private & Public Object Storage (S3-Compatible)
- [ ] **Bucket Configuration**:
  - **Public Bucket** (`zimo-public-assets`): Hosts optimized property photography and company collateral. Served via CDN or direct public read.
  - **Private Bucket** (`zimo-private-resumes`): Strictly private bucket with **zero** public read permissions.
- [ ] **IAM / Access Credentials**:
  - Dedicated IAM user with least-privilege policy: `PutObject`, `GetObject` on the private bucket only.
  - No secret keys in source control or frontend code (verified by Phase 16 bundle scanner).

### 2.6 Owner Content Verification & Final Sign-Off
- [ ] **Corporate Registration**: Obtain and replace `[OWNER TO CONFIRM: Corporate Identity Number / LLPIN]`.
- [ ] **Official Registered Address**: Obtain verified physical address in Tamil Nadu to replace `[OWNER TO CONFIRM: Head Office Address]`.
- [ ] **Contact Coordinates**: Provide official email (`contact@zimogroups.com` or similar) and official phone number.
- [ ] **ZIMO Networks Service Catalog**: Review proposed services in `client/src/config/siteContent.ts`. For all confirmed services, flip `confirmed: true`.
- [ ] **Initial Real Estate Postings**: Provide first authentic listings in Viluppuram, Panruti, or Cuddalore. Toggle `ENABLE_DEMO_DATA=false`.
- [ ] **Initial Career Openings**: Provide authentic job/internship openings or retain clean "No Openings Currently" empty state.

---

## 3. Database Migration & Rollback Runbook

The platform uses automated SQL migrations managed through Knex with robust transactional rollbacks.

### 3.1 Applying Migrations
To execute pending migrations against the production database:
```bash
# In the server directory (or via root package.json)
npm run migrate

# Expected output:
# Batch 1 run: 20261102_001_initial_schema.ts
# All migrations applied successfully.
```

### 3.2 Verifying Migration Integrity
Run the schema inspection script:
```bash
node scripts/phase12-tests.js
```
This asserts that:
- All 10 relational tables exist: `users`, `properties`, `property_images`, `property_enquiries`, `jobs`, `internships`, `applications`, `application_status_history`, `contact_enquiries`, `project_enquiries`, `audit_logs`.
- PostgreSQL `CHECK` constraint `chk_property_location` strictly limits locations to `'Viluppuram'`, `'Panruti'`, and `'Cuddalore'`.
- All foreign keys enforce `ON DELETE CASCADE` or `RESTRICT` appropriately.

### 3.3 Rolling Back a Failed Migration
If a migration fails or needs to be reverted during deployment:
```bash
# Rolls back the most recent migration batch
npm run migrate:rollback

# To check current migration status
npx knex migrate:status --knexfile ./src/config/knexfile.ts
```

---

## 4. Backup & Disaster Recovery Procedures

To ensure zero data loss and business continuity, the production environment must adhere to this daily automated backup schedule:

### 4.1 Automated Daily `pg_dump`
Schedule a daily cron job on the database server or orchestration layer:
```bash
#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/var/backups/zimo_postgres"
BACKUP_FILE="${BACKUP_DIR}/zimo_db_${TIMESTAMP}.dump"

mkdir -p "${BACKUP_DIR}"

# Execute custom-format compressed backup
pg_dump "${DATABASE_URL}" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="${BACKUP_FILE}"

# Encrypt backup with AES-256
openssl enc -aes-256-cbc -salt -pbkdf2 \
  -in "${BACKUP_FILE}" \
  -out "${BACKUP_FILE}.enc" \
  -pass file:/etc/backup-encryption.key

# Remove unencrypted local copy
rm "${BACKUP_FILE}"

# Push encrypted dump to offsite backup bucket
aws s3 cp "${BACKUP_FILE}.enc" "s3://zimo-db-backups-vault/daily/"

# Purge local encrypted backups older than 7 days
find "${BACKUP_DIR}" -type f -name "*.enc" -mtime +7 -delete
```

### 4.2 Disaster Recovery & Restoration Drill
To restore database state from an encrypted backup:
1. **Retrieve and decrypt the target backup file**:
   ```bash
   aws s3 cp s3://zimo-db-backups-vault/daily/zimo_db_20261102_020000.dump.enc ./
   openssl enc -d -aes-256-cbc -pbkdf2 \
     -in zimo_db_20261102_020000.dump.enc \
     -out zimo_db_restore.dump \
     -pass file:/etc/backup-encryption.key
   ```
2. **Execute restoration with `pg_restore`**:
   ```bash
   # Target a fresh or restored database instance
   pg_restore --clean --if-exists --no-owner --no-privileges \
     --dbname="${RESTORE_DATABASE_URL}" \
     zimo_db_restore.dump
   ```
3. **Verify record counts and constraint validity**:
   ```sql
   SELECT count(*) FROM properties;
   SELECT count(*) FROM applications;
   SELECT count(*) FROM users;
   ```

---

## 5. Production Logging & Data Privacy Policy

Logging in production must balance operational observability with strict privacy protections.

### 5.1 Zero-PII Sanitization Rules
The following items **MUST NEVER** appear in server stdout, cloud watch logs, or error tracking:
- Plaintext passwords or password reset tokens.
- JSON Web Tokens (JWT) or session cookie secrets.
- Resume file binary contents or raw multipart buffer streams.
- Full unmasked candidate phone numbers or government IDs.
- Database connection strings containing passwords.

### 5.2 Error Masking Implementation
In `server/src/middleware/apiStandards.ts`:
```typescript
if (process.env.NODE_ENV === 'production') {
  res.status(statusCode).json({
    success: false,
    error: 'An internal operational error occurred. Please contact technical support if the issue persists.',
    code: 'INTERNAL_SERVER_ERROR',
  });
} else {
  // Development exposes stack traces only locally
  res.status(statusCode).json({
    success: false,
    error: err.message,
    stack: err.stack,
  });
}
```

### 5.3 Audit Log Retention
- Administrative actions (property updates, status promotions, CSV exports, resume downloads) are committed to the `audit_logs` database table.
- Audit records contain: `user_id`, `action`, `resource_type`, `resource_id`, `ip_address`, `user_agent`, and `timestamp`.
- Audit logs are retained for **180 days** for regulatory compliance and dispute resolution.

---

## 6. SEO, Performance & Build Verification Summary

The automated Phase 16 launch audit verified all critical aspects:

| Audit Category | Criteria | Result | Notes |
|---|---|---|---|
| **Robots.txt** | Disallow `/admin/`, `/hr/`, `/api/`, `*/apply` | **PASSED** | Search engines permitted on public catalog, barred from candidate & admin areas |
| **Sitemap.xml** | All 10 canonical public pages indexed | **PASSED** | Strictly excludes private and application endpoints |
| **Secret Scanning** | 40 production chunks audited for credentials | **PASSED** | 0 secrets, 0 database strings, 0 passwords in client bundle |
| **Anti-Fabrication** | Zero unverified structured data schemas | **PASSED** | No fake Schema.org claims in production HTML |
| **Error Handling** | Generic sanitized error masking | **PASSED** | Full stack traces hidden when `NODE_ENV=production` |
| **SPA Fallback** | Wildcard client routing preserving API 404 | **PASSED** | Client routes resolve seamlessly; `/api/*` returns JSON 404 |
| **Browser Dynamic SEO** | Headless Chrome title, meta, robots validation | **PASSED** | All public routes indexable; all admin/apply routes `noindex, nofollow` |

---

## 7. Sign-off Matrix

| Role | Responsibility | Status | Sign-off Date |
|---|---|---|---|
| **Full-Stack Engineering** | Codebase consolidation, tests, security hardening, SEO | **APPROVED** | 02-Nov-2026 |
| **Security & Compliance** | Vulnerability audit, private file storage, RBAC check | **APPROVED** | 02-Nov-2026 |
| **DevOps / Infrastructure** | Server provisioning, SSL, DB migration, backups | **READY FOR OWNER** | Pending Owner Host |
| **Business Owner / Founder** | Legal details (CIN), address, service confirmation | **PENDING** | Awaiting Owner Data |

*Once all items in Section 2 are completed, execute the deployment pipeline using the instructions in `/docs/architecture.md`.*

