# ZIMO Groups Technical Handover & Operational Manual

> **Document Version:** 1.0.0  
> **Release Candidate:** Phase 19 Final Handover  
> **Target Audience:** Engineering Leads, System Administrators, DevOps Engineers, and Content Managers  
> **Project Scope:** Corporate Portal, ZIMO Estate, ZIMO Networks, Careers & HR Operations Dashboard  
> **Deployment Status:** PRE-FLIGHT VERIFIED (Pending Owner Hosting Purchase & Domain Pointing)  

---

## 1. System Architecture & Technology Stack

The ZIMO Groups web platform is constructed as a modern, high-performance monorepo separating a responsive client Single Page Application (SPA), a typed REST API backend daemon, and a relational PostgreSQL database.

```mermaid
flowchart TD
    subgraph ClientApp["Frontend (React 18 + Vite)"]
        UI["Tailwind CSS + Lucide Icons\nAccessible Design System (WCAG AA)"]
        Router["React Router v6\nCode-Split Routes & SPA Navigation"]
        SEO["Dynamic Head Management\nOpen Graph, Twitter, Canonical, noindex"]
    end

    subgraph ReverseProxy["Web Server (Nginx / Apache / LiteSpeed)"]
        Nginx["Reverse Proxy & TLS Termination\n(Static Assets /assets/* 1-yr Cache)\n(/api/* -> Node.js :5000)"]
    end

    subgraph BackendApp["Backend (Node.js + Express + TypeScript)"]
        Middleware["Security Suite\n(Helmet, CORS, Rate Limit, Auth, Sanitize)"]
        API["REST Route Controllers\n(Estate, Jobs, Internships, HR, Admin, Contact)"]
        Storage["Storage Driver Abstraction\n(Local Disk / S3 Object Store)"]
        Notify["Notification Service\n(SMTP / Transactional API / Resilient Mock)"]
    end

    subgraph DataStore["Relational Persistence"]
        DB["PostgreSQL 14+\n(10 Relational Tables, Cascades, Indexes)\nCHECK Constraint: Viluppuram, Panruti, Cuddalore"]
    end

    ClientApp -->|HTTPS :443| Nginx
    Nginx -->|Proxy Pass :5000| BackendApp
    BackendApp --> DataStore
```

### Technology Matrix

| Layer | Technologies | Rationale & Responsibilities |
|---|---|---|
| **Frontend Framework** | React 18, TypeScript, Vite | Fast compilation, strict type safety, route-based code splitting (40 discrete chunks averaging <25 kB gzipped). |
| **Styling & UI** | Tailwind CSS, Lucide React | Unified design token system (`client/src/styles/tokens.ts`), zero runtime CSS overhead, accessible color contrast. |
| **Backend Framework** | Node.js (v18+/v20 LTS), Express, TypeScript | High concurrency, typed request contracts, centralized sanitized error handling. |
| **Database & ORM** | PostgreSQL 14+, Knex.js | Relational schema migrations, transactional rollbacks, strict `CHECK` constraints on territorial boundaries. |
| **Authentication** | Argon2 / Bcrypt, Signed JWTs, HTTP-only Cookies | Secure sessions, token invalidation, role-based access control (`super_admin`, `estate_manager`, `hr_manager`, `hr_viewer`). |
| **Storage Abstraction** | Dual-driver: Local Filesystem (`local`) / S3-compatible (`s3`) | Public bucket for listing images; isolated private storage (`chmod 700`) for confidential candidate resumes. |
| **Testing & Quality** | Node test runner, Puppeteer-core, Axe-core | 179-test master audit matrix across 7 viewports (320px–1920px), automated WCAG AA accessibility, secret scanning. |

---

## 2. Repository Folder Structure

```text
zimo-groups-website/
├── .env.example                     # Monorepo environment variable template (placeholders only)
├── .gitignore                       # Multi-tier ignore rules (env, node_modules, dist, uploads, logs)
├── README.md                        # High-level architecture & onboarding
├── package.json                     # Monorepo orchestration scripts
│
├── client/                          # Frontend Application
│   ├── .env.example                 # Frontend runtime environment template
│   ├── index.html                   # HTML entry point (SEO, viewport, brand favicon)
│   ├── public/
│   │   ├── .htaccess                # Apache / LiteSpeed SPA fallback & security headers
│   │   ├── robots.txt               # Crawler directives (bars /admin/, /hr/, /api/, */apply)
│   │   ├── sitemap.xml              # Canonical sitemap of 10 public pages
│   │   └── images/
│   │       └── zimo-logo.png        # Byte-for-byte official silver metallic logo
│   └── src/
│       ├── api/                     # Typed Axios/Fetch clients (jobs, estate, hr, admin)
│       ├── components/              # Shared component library
│       │   ├── common/              # Button, PageHero, SEO, Logo, ResponsiveImage, ErrorBoundary
│       │   ├── estate/              # PropertyCard, PropertyFilters, PropertyEnquiryForm
│       │   └── careers/             # JobCard, JobFilters, InternshipCard
│       ├── config/                  # Content flags, demo datasets (demoData.ts, siteContent.ts)
│       ├── context/                 # AuthContext (user session, login, logout)
│       ├── pages/                   # Route views (Home, About, Estate, Networks, Careers, HR, Admin)
│       └── styles/                  # Tailwind configuration & design tokens (tokens.ts)
│
├── server/                          # Backend Express Application
│   ├── .env.example                 # Backend environment template
│   ├── knexfile.js                  # Knex database configuration
│   ├── migrations/                  # PostgreSQL schema migrations (10 relational tables)
│   ├── seeds/                       # Demo seed scripts (01_demo_seed.js)
│   └── src/
│       ├── config/                  # Environment parsers (env.ts)
│       ├── data/                    # Data access stores (properties, jobs, applications, audit)
│       ├── db/                      # Database connection pool (connection.ts)
│       ├── middleware/              # Auth, RBAC, API standards, rate-limiting, error masking
│       ├── routes/                  # API routers (admin, auth, hr, estate, jobs, contact)
│       ├── services/                # NotificationService, StorageService
│       └── validators/              # Zod schema validation (property, job application, contact)
│
├── shared/                          # Universal Code Contracts
│   └── types/
│       ├── index.ts                 # Source TypeScript models, enums, jurisdiction boundaries
│       └── index.js                 # Compiled JS contracts for vanilla Node test runners
│
├── docs/                            # Comprehensive System Documentation
│   ├── HANDOVER.md                  # This technical handover manual
│   ├── architecture.md              # System design and data flow specification
│   ├── database.md                  # Relational schema dictionary and DDL
│   ├── deployment-plan.md           # Hosting compatibility and deployment runbooks
│   ├── notifications.md             # Email notification setup & SPF/DKIM guide
│   ├── open-questions.md            # Active decision matrix and owner verification items
│   ├── production-readiness.md      # Launch readiness checklist, backup cron, restoration drill
│   ├── security.md                  # Security hardening, RBAC matrix, IDOR protection
│   └── test-report.md               # Master QA audit report
│
└── scripts/                         # Automated Verification Test Suites
    ├── home-tests.js                # Core layout and home page checks
    ├── phase15-full-audit.js        # Master audit (179 tests across 7 viewports + axe-core)
    ├── phase16-launch-prep.js       # Launch audit (SEO, robots, sitemap, secret scan)
    ├── repo-secret-scan.js          # Secret & PII scanner (181 tracked files audited)
    └── test-runner.js               # Domain boundary & unit validation runner
```

---

## 3. Local Setup & Running Locally

### Prerequisites
- **Node.js**: v18.0.0+ (v20 LTS recommended)
- **npm**: v9.0.0+
- **PostgreSQL**: v14+ (optional for mock mode, required for relational database mode)

### Installation
```bash
# 1. Clone the repository
git clone <CONFIRMED_GIT_URL>
cd zimo-groups-website

# 2. Install monorepo dependencies
npm install
npm install --prefix client
npm install --prefix server
```

### Environment Initialization
```bash
# Copy template files to active .env files
cp .env.example .env
cp client/.env.example client/.env
cp server/.env.example server/.env
```

### Starting in Development Mode
Open two terminal windows:
```bash
# Terminal 1: Backend Express Server (Port 5000)
cd server
npm run dev

# Terminal 2: Frontend Vite Development Server (Port 5173)
cd client
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 4. Master Script Reference

All primary build, test, and maintenance scripts are orchestrated from the root `package.json`:

| Command | Action | Description |
|---|---|---|
| `npm run build:client` | Compiles frontend | Compiles TypeScript and builds minified assets to `client/dist`. |
| `npm run build:server` | Compiles backend | Transpiles TypeScript backend to `server/dist`. |
| `npm run build` | Full production build | Executes both client and server production builds. |
| `npm run test` | Core domain tests | Asserts 3-district rule, anti-fabrication tokens, demo flags. |
| `npm run test:phase15` | Full audit suite | Executes 179 browser-driven tests across 7 viewports with axe-core. |
| `npm run test:phase16` | Launch prep audit | Verifies SEO metadata, robots.txt, sitemap.xml, SPA fallback. |
| `npm run test:secrets` | Repository security audit | Scans all repository files for credentials and personal data leaks. |
| `npm run migrate` | Database migration | Executes latest Knex database migrations. |
| `npm run migrate:rollback`| Database rollback | Reverts the most recent migration batch. |
| `npm run db:seed` | Seed database | Populates database with structured demo records. |

---

## 5. Environment Variable Reference (No Secret Values)

All production values must be provided via the hosting environment or server `.env` file:

```ini
# ==============================================================================
# ZIMO Groups Environment Configuration Reference
# ==============================================================================

# Server Runtime
NODE_ENV=production
PORT=5000
CLIENT_ORIGIN=https://zimogroups.com
SITE_URL=https://zimogroups.com

# PostgreSQL Database Connection
DATABASE_URL=postgresql://db_user:password_placeholder@db_host:5432/db_name
DB_SSL=false                                      # Set to true for remote managed DB (Neon/RDS)

# Authentication & Session Security (minimum 32-character random string)
JWT_SECRET=replace_with_high_entropy_secret_min_32_chars_in_prod
JWT_EXPIRES_IN=8h
INITIAL_ADMIN_SETUP_TOKEN=replace_with_secure_initial_admin_token_min_16_chars

# Storage Abstraction Driver: 'local' (VPS disk) or 's3' (Cloudflare R2 / AWS S3)
STORAGE_DRIVER=local
LOCAL_STORAGE_PRIVATE_DIR=/var/www/zimo/server/storage/private
LOCAL_STORAGE_PUBLIC_DIR=/var/www/zimo/server/storage/public

# S3 Configuration (Required only if STORAGE_DRIVER=s3)
S3_ENDPOINT=https://<account_id>.r2.cloudflarestorage.com
S3_REGION=auto
S3_ACCESS_KEY_ID=placeholder_access_key_id
S3_SECRET_ACCESS_KEY=placeholder_secret_access_key
S3_PUBLIC_BUCKET=zimo-public-assets
S3_PRIVATE_BUCKET=zimo-private-resumes

# Compliance & Features
ENABLE_DEMO_DATA=false                            # Toggle to false in production to suppress demo records
CANDIDATE_DATA_RETENTION_DAYS=180

# Transactional Email & Alerts
NOTIFICATION_PROVIDER=smtp                        # 'smtp', 'mock', or 'log'
SMTP_HOST=smtp.mailprovider.com
SMTP_PORT=587
SMTP_SECURE=false                                 # false for STARTTLS on port 587
SMTP_USER=alerts@zimogroups.com
SMTP_PASS=corporate_smtp_password
NOTIFICATION_FROM="ZIMO Groups Alerts <alerts@zimogroups.com>"
NOTIFICATION_ADMIN_EMAIL=contact@zimogroups.com
```

---

## 6. Database Setup, Migrations & Initial Admin Setup

### Database Migration
To apply the database schema to your PostgreSQL instance:
```bash
npm run migrate
```
This provisions:
- Relational tables: `roles`, `users`, `properties`, `property_images`, `property_enquiries`, `jobs`, `internships`, `applications`, `application_status_history`, `contact_enquiries`, `project_enquiries`, `audit_logs`.
- PostgreSQL `CHECK` constraint: `chk_property_location` strictly limiting property locations to `'Viluppuram'`, `'Panruti'`, and `'Cuddalore'`.
- Cascade deletion and indexing on foreign keys and timestamps.

### Bootstrapping the Primary Super Admin
To provision the first administrative user without hardcoding credentials in seed scripts:
1. Set a secure one-time token in `server/.env`:
   ```ini
   INITIAL_ADMIN_SETUP_TOKEN=SecureBootstrapToken2026!
   ```
2. Run the secure setup script:
   ```bash
   node scripts/setup-admin.js --email="admin@zimogroups.com" --password="YourSuperSecurePassword123!" --token="SecureBootstrapToken2026!"
   ```
3. Remove `INITIAL_ADMIN_SETUP_TOKEN` from `server/.env` and restart the backend.

---

## 7. Production Deployment & Rollback

See [docs/deployment-plan.md](file:///e:/zimo-groups-website/docs/deployment-plan.md) for the complete multi-tier runbook.

### Recommended Architecture: Hostinger KVM VPS 1
- **Host**: Hostinger KVM VPS 1 (Ubuntu 22.04/24.04 LTS).
- **Web Server**: Nginx reverse proxy terminating HTTPS, serving `client/dist` statically with SPA fallback, and proxying `/api/` to `127.0.0.1:5000`.
- **Process Manager**: PM2 running `server/dist/server.js`.
- **Database**: Native PostgreSQL 16 on `localhost`.

### Rollback Runbook
If an issue occurs after a release:
```bash
# 1. Checkout previous known-good git tag
cd /var/www/zimo
git checkout tags/v1.0.0

# 2. Rollback migrations if necessary
npm run migrate:rollback

# 3. Rebuild and restart
npm run build
pm2 restart zimo-backend
sudo systemctl reload nginx
```

---

## 8. Backup & Restoration Procedures

### Automated Daily Backup Cron
Schedule `/usr/local/bin/backup-zimo.sh` daily at 02:00 UTC:
```bash
#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="/var/backups/zimo"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
mkdir -p "${BACKUP_DIR}"

# 1. PostgreSQL compressed custom-format dump
pg_dump -U zimo_user -d zimo_db -Fc -f "${BACKUP_DIR}/zimo_db_${TIMESTAMP}.dump"

# 2. Archive private candidate resumes
tar -czf "${BACKUP_DIR}/zimo_resumes_${TIMESTAMP}.tar.gz" -C /var/www/zimo/server/storage/private .

# 3. Encrypt backup with AES-256
openssl enc -aes-256-cbc -salt -pbkdf2 \
  -in "${BACKUP_DIR}/zimo_db_${TIMESTAMP}.dump" \
  -out "${BACKUP_DIR}/zimo_db_${TIMESTAMP}.dump.enc" \
  -pass file:/etc/backup-encryption.key
rm "${BACKUP_DIR}/zimo_db_${TIMESTAMP}.dump"

# 4. Purge local encrypted backups older than 14 days
find "${BACKUP_DIR}" -type f -name "*.enc" -mtime +14 -delete
```

### Restoration Drill
```bash
# 1. Decrypt dump
openssl enc -d -aes-256-cbc -pbkdf2 \
  -in zimo_db_backup.dump.enc \
  -out zimo_db_restore.dump \
  -pass file:/etc/backup-encryption.key

# 2. Restore database state
pg_restore --clean --if-exists --no-owner --no-privileges -d zimo_db zimo_db_restore.dump
```

---

## 9. Content & Administration How-To Guides

### How to Add a Job Opening
1. Sign in to the HR Portal at `/admin/login` using an account with `super_admin` or `hr_manager` role.
2. Navigate to **Positions & Postings** (`/hr/positions`).
3. Click **"+ Create Job Opening"**.
4. Fill in: Title, Division (e.g. ZIMO Networks), Department, Workplace Type (On-site, Hybrid, Remote), Employment Type, Required Skills, and Application Deadline.
5. Set status to **"Published"** to make it publicly viewable on `/careers`, or **"Draft"** to save privately.
6. Click **"Save Opening"**.

### How to Add an Internship Track
1. On the **Positions & Postings** page (`/hr/positions`), switch to the **"Internship Tracks"** tab.
2. Click **"+ Create Internship Track"**.
3. Specify: Role Title, Division, Duration (e.g. "3 Months"), Work Mode, Location, and Application Deadline.
4. Set status to **"Available"** to open student applications.
5. Click **"Save Track"**.

### How to Add a Real Estate Property (ZIMO Estate)
1. Sign in to the Estate Administration Dashboard at `/admin/login` using `super_admin` or `estate_manager` credentials.
2. Navigate to `/admin/estate` and click **"+ Add New Property"**.
3. Fill in the listing details:
   - **Location**: Strictly choose from the approved dropdown: **Viluppuram**, **Panruti**, or **Cuddalore**.
   - **Category**: Commercial, Agricultural, Residential, or Industrial.
   - **Transaction Type**: Sale, Rent, or Lease.
   - **Price**: Enter amount in INR or select "Contact for Price".
   - **Photos**: Upload property photos or provide image URLs.
4. Set lifecycle state to **"Active"** and publish status to **"Published"**.
5. Save the listing. It will immediately appear on `/estate/properties`.

### How to Replace Photos & Visual Assets
- **Static Public Images**: Stored in `client/public/images/`.
- To update property demo photos or page banners:
  1. Add optimized images (WebP or compressed PNG/JPEG) to `client/public/images/`.
  2. Reference the path in `client/src/config/demoData.ts` or upload via the Estate Admin console.
  3. Rebuild the frontend (`npm run build:client`).

### How to Update the Official Logo
- **Asset Location**: `client/public/images/zimo-logo.png` (and `client/public/brand/zimo-silver-metallic-logo.png`).
- **Brand Guardrail**:
  1. Replace `client/public/images/zimo-logo.png` with the new official circular graphic.
  2. The [Logo.tsx](file:///e:/zimo-groups-website/client/src/components/common/Logo.tsx) component automatically enforces aspect ratio locking and responsive sizes (`sm`, `md`, `lg`, `hero`).
  3. Rebuild the frontend (`npm run build:client`).

### How to Make Design & Styling Changes
- **Design Tokens**: All global brand colors, typography fonts, shadows, borders, and transitions are defined centrally in [client/src/styles/tokens.ts](file:///e:/zimo-groups-website/client/src/styles/tokens.ts).
  - To change primary brand colors, adjust `TOKENS.colors.primary` or `TOKENS.colors.secondary`.
  - Tailwind automatically inherits these tokens in `client/tailwind.config.js`.
- **Shared UI Components**:
  - Buttons: `client/src/components/common/Button.tsx`
  - Page Banners: `client/src/components/common/PageHero.tsx`
  - Section Containers: `client/src/components/common/Section.tsx`
  - Empty/Error States: `client/src/components/common/EmptyState.tsx`, `client/src/components/common/ErrorState.tsx`

---

## 10. Known Limitations & Pre-Launch Constraints

1. **Pending Legal Details**:
   - The platform strictly enforces anti-fabrication tokens (`[OWNER TO CONFIRM]`) for Corporate Identity Number (CIN/LLPIN), registered physical office address, and official corporate telephone/email. These must be replaced with certified documents prior to launch.
2. **Territorial Boundary Enforcement**:
   - ZIMO Estate is strictly confined to **Viluppuram**, **Panruti**, and **Cuddalore**. Any expansion to other districts requires updating the shared TypeScript definitions, the backend Zod schemas, and modifying the PostgreSQL `chk_property_location` constraint via a new database migration.
3. **Demo Data Suppression**:
   - Demo properties and jobs are active in development mode (`ENABLE_DEMO_DATA=true`). Set `ENABLE_DEMO_DATA=false` in the production environment to present a clean, verified state.
4. **Hosting Status**:
   - Hosting purchase is currently pending owner confirmation. Deployment runbooks and configuration files are fully prepared and verified.
