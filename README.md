# ZIMO Groups Web Platform

Enterprise Corporate Portal, Real Estate Management Platform (ZIMO Estate), Technology Services Gateway (ZIMO Networks), and Unified Career & HR Operations Dashboard.

---

## 1. Overview & Core Invariants

The ZIMO Groups web platform is an integrated, highly secure corporate and operational web system. It provides a multi-divisional presence for ZIMO Groups while enforcing enterprise-level data privacy, strict regulatory boundaries, and anti-fabrication safeguards.

### Core Architectural Invariants:
1. **Strict 3-District Territorial Boundary (ZIMO Estate)**:
   - ZIMO Estate operates strictly within three designated districts in Tamil Nadu: **Viluppuram**, **Panruti**, and **Cuddalore**.
   - Enforced at four separate layers: UI dropdowns, shared TypeScript types, backend Zod schemas, and PostgreSQL `CHECK` constraints (`chk_property_location`).
2. **Zero Fabrication & Anti-Hype**:
   - All unverified business data is explicitly demarcated with `[OWNER TO CONFIRM]` (Corporate Identity Number/LLPIN, physical office address, phone, email).
   - Proposed services for **ZIMO Networks** (AI/ML, Cloud Solutions, Mobile Apps) are driven from configuration (`client/src/config/siteContent.ts`) and never promise finalized pricing, capability, or timelines without owner confirmation.
   - All demo property, job, and internship listings are tagged `isDemo: true` and labeled `[DEMO]`. In production, these can be completely suppressed via `ENABLE_DEMO_DATA=false`.
3. **Privacy-First Candidate & Buyer Data**:
   - Candidate resumes and job applications are classified as confidential personal data.
   - Uploaded resumes are never stored in public directories or given public HTTP URLs; they are stored in private storage and streamed only to authenticated HR personnel with strict audit logging.

---

## 2. Technology Stack

- **Frontend**:
  - React 18, TypeScript, Vite
  - Tailwind CSS, Lucide React icons
  - Accessible design system (WCAG AA compliant, verified with axe-core)
  - Code-split routes with dynamic imports and lazy loading
- **Backend**:
  - Node.js, Express, TypeScript
  - Knex.js query builder with migration and rollback engine
  - PostgreSQL 14+ (compatible with PGlite for localized testing)
  - Zod runtime request validation
  - Security suite: Helmet (CSP, HSTS), CORS, Argon2 / Bcrypt password hashing, signed HTTP-only cookies, rate limiting, anti-CSRF
- **Storage & Infrastructure**:
  - Dual-driver storage abstraction: local private filesystem (dev) and S3-compatible private bucket (prod)
  - Shared `NotificationService` supporting SMTP providers, API integrations, and failure-resilient mock delivery
  - Zero-secret client build bundle audited against sensitive credential patterns

---

## 3. Repository Folder Structure

```text
zimo-groups-website/
├── .env.example             # Root environment variable template (placeholders only)
├── .gitignore               # Multi-tier ignore rules (env, node_modules, dist, uploads, logs)
├── README.md                # Project documentation and engineering runbook
├── package.json             # Root monorepo script orchestration
│
├── client/                  # Frontend Single Page Application (Vite + React + TS)
│   ├── .env.example         # Client environment configuration
│   ├── index.html           # HTML entry point (SEO & viewport metadata)
│   ├── public/              # Static public assets, robots.txt, sitemap.xml
│   └── src/
│       ├── api/             # Typed API clients (estate, jobs, internships, HR, admin)
│       ├── components/      # UI component library (layout, common, careers, estate, networks)
│       ├── config/          # Site configuration, demo datasets, content flags
│       ├── context/         # React Contexts (AuthContext)
│       ├── pages/           # Route views (Home, About, Estate, Networks, Careers, HR, Admin)
│       └── styles/          # Tailwind configuration and design tokens
│
├── server/                  # Backend Express REST API (Node.js + TypeScript)
│   ├── .env.example         # Server environment configuration
│   ├── knexfile.js          # Knex database migration & connection configuration
│   ├── migrations/          # DDL migrations (tables, foreign keys, CHECK constraints)
│   ├── seeds/               # Controlled seed scripts
│   └── src/
│       ├── config/          # Environment parsers and constants
│       ├── data/            # Persistence repositories (properties, jobs, applications, audit)
│       ├── db/              # Knex database connection pooling
│       ├── middleware/      # Auth, RBAC, rate-limiting, error sanitization, API standards
│       ├── routes/          # REST route handlers (admin, auth, hr, estate, jobs, contact)
│       ├── services/        # NotificationService, StorageService
│       └── validators/      # Zod validation schemas
│
├── shared/                  # Shared TypeScript contracts and types
│   └── types/               # Source models (PropertyListing, JobOpening, Application, etc.)
│
├── docs/                    # Architectural and operational documentation
│   ├── architecture.md      # Full architecture specification
│   ├── database.md          # PostgreSQL relational schema and data dictionary
│   ├── notifications.md     # Notification service setup and deliverability
│   ├── open-questions.md    # Active decision matrix and owner verification items
│   ├── production-readiness.md # Pre-flight checklist, backups, and launch runbook
│   ├── security.md          # Security hardening, RBAC matrix, and vulnerability policy
│   └── test-report.md       # Master QA audit report across all phases
│
└── scripts/                 # Automated verification and audit test runners
    ├── phase15-full-audit.js # Master audit (179 assertions: responsive, functional, a11y)
    ├── phase16-launch-prep.js# Launch audit (SEO, robots, sitemap, secret scan, SPA fallback)
    ├── repo-secret-scan.js  # Candidate file scanner for secrets and personal data
    └── test-runner.js       # Core domain and API unit test runner
```

---

## 4. Local Setup & Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher (verified on Node.js v20 LTS and v24)
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14+ (optional for mock/development mode; required for live relational persistence)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd zimo-groups-website
```

### 2. Install Dependencies
Install dependencies across the monorepo:
```bash
npm install
npm run install:all # Or run npm install in client/ and server/
```

### 3. Configure Environment Variables
Copy example configurations into active `.env` files:
```bash
# Root
cp .env.example .env

# Client
cp client/.env.example client/.env

# Server
cp server/.env.example server/.env
```
> [!IMPORTANT]
> The template files contain safe development defaults and placeholders. **Never** put production secrets or API keys into `.env.example`.

### 4. Database Setup & Migrations
Ensure PostgreSQL is running locally, then apply migrations:
```bash
npm run migrate
```
To load demo datasets for local evaluation:
```bash
npm run db:seed
```

### 5. Running the Application Locally
Run backend and frontend concurrently in development mode:
```bash
# Terminal 1: Backend Express Server (Port 5000)
cd server
npm run dev

# Terminal 2: Frontend Vite Dev Server (Port 5173)
cd client
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 5. Available Scripts

All primary operations can be executed from the root directory:

| Script | Command | Purpose |
|---|---|---|
| **Build Client** | `npm run build:client` | Compiles TypeScript and builds production Vite assets into `client/dist` |
| **Build Server** | `npm run build:server` | Compiles TypeScript backend into `server/dist` |
| **Full Build** | `npm run build` | Builds both frontend and backend for production |
| **Core Tests** | `npm run test` | Executes domain constraint tests (3 districts, anti-fabrication) |
| **Full Audit** | `npm run test:phase15` | Runs 179-test master audit (7 viewports, a11y, WCAG AA, axe-core) |
| **Launch Audit** | `npm run test:phase16` | Validates SEO, robots.txt, sitemap.xml, SPA fallback, secret scan |
| **Secret Scan** | `node scripts/repo-secret-scan.js` | Audits repository files for credentials and personal data |
| **Migrate DB** | `npm run migrate` | Applies latest Knex database migrations |
| **Rollback DB** | `npm run migrate:rollback` | Reverts the most recent migration batch |
| **Seed DB** | `npm run db:seed` | Populates database with structured demo records |

---

## 6. Testing & Quality Assurance

The codebase includes an automated multi-layered testing suite:

1. **Unit & API Domain Tests**:
   - Tests boundary enforcement: location outside Viluppuram, Panruti, Cuddalore is rejected with HTTP 400.
   - Tests role segregation: Estate Managers cannot access HR endpoints; HR Viewers cannot update candidate status.
2. **Accessibility & Responsive Audit (`npm run test:phase15`)**:
   - Tests multi-viewport layouts: **320px**, **375px**, **390px**, **768px**, **1024px**, **1366px**, and **1920px**.
   - Asserts zero horizontal page overflows across all public and admin pages.
   - Automated `axe-core` accessibility scan verifying **0 critical or serious WCAG AA violations**.
3. **Launch & Security Audit (`npm run test:phase16`)**:
   - Scans 40 compiled JavaScript chunks for credential leaks.
   - Verifies `<meta name="robots" content="noindex, nofollow">` on administrative and candidate submission routes.
   - Validates client-side SPA routing fallback and API 404 preservation.

---

## 7. Build & Deployment Guidelines

### Production Build
Execute the unified build command:
```bash
npm run build
```
This produces:
- `client/dist/`: Static assets, code-split JavaScript chunks, CSS, and `index.html`.
- `server/dist/`: Transpiled Node.js backend.

### Running in Production
```bash
export NODE_ENV=production
node server/dist/server.js
```
The Express server automatically:
- Serves static assets from `client/dist/assets` with long-term cache headers (`max-age=31536000, immutable`).
- Directly serves `robots.txt` and `sitemap.xml`.
- Forwards non-API requests to `client/dist/index.html` (wildcard SPA fallback).
- Returns sanitized JSON error envelopes hiding internal stack traces.

---

## 8. Pre-Release Review Checklist

Before opening the site to public users or search crawlers:

- [ ] **Owner Legal Sign-Off**:
  - Replace `[OWNER TO CONFIRM: Corporate Identity Number / LLPIN]` in footer and about pages.
  - Replace `[OWNER TO CONFIRM: Head Office Address]` with verified Tamil Nadu registered office address.
  - Supply verified phone number and general corporate email.
- [ ] **Service Catalog Approval (ZIMO Networks)**:
  - Review proposed IT services in `client/src/config/siteContent.ts`. Set `confirmed: true` only for services ready for client engagement.
- [ ] **Estate Postings**:
  - Supply verified real estate listings in Viluppuram, Panruti, or Cuddalore. Toggle `ENABLE_DEMO_DATA=false` in `.env`.
- [ ] **Email Provider Authentication**:
  - Ensure DNS records (SPF, DKIM, DMARC) are validated for the sending domain before setting `NOTIFICATION_PROVIDER=smtp`.
- [ ] **Private Resume Storage**:
  - Ensure `S3_PRIVATE_BUCKET` is created with zero public read permissions.
- [ ] **Initial Admin Security**:
  - Bootstrap primary `super_admin` using `INITIAL_ADMIN_SETUP_TOKEN`, then remove the token from environment variables.

---

## 9. Contributing & Engineering Practices

### Branching Strategy
- **`main`**: Production branch. Always deployable and tested.
- **`develop`**: Integration branch for pre-release features.
- **`feature/<name>`**: Feature branches branched from `develop`.
- **`fix/<issue>`**: Bug fix branches.

### Commit Message Conventions
Follow Conventional Commits:
- `feat: <description>` - A new user-facing feature or enhancement
- `fix: <description>` - A bug fix
- `docs: <description>` - Documentation updates
- `test: <description>` - Adding or modifying test suites
- `refactor: <description>` - Code restructuring without behavioral changes
- `chore: <description>` - Build, tooling, or dependency updates

### Guardrails
- **Zero Secrets**: Never commit real passwords, API keys, private keys, or `.env` files. Run `node scripts/repo-secret-scan.js` before submitting pull requests.
- **Preserve History**: Never force push (`git push --force`) or rewrite shared history on `main` without explicit approval.

---

## 10. Connecting a Remote Git Repository

If this repository has just been initialized locally and no remote has been linked yet:

```bash
# 1. Add your authenticated remote repository (GitHub, GitLab, Bitbucket, etc.)
git remote add origin <CONFIRMED_GIT_REMOTE_URL>

# 2. Verify remote connection
git remote -v

# 3. Push main branch and set upstream tracking
git push -u origin main
```

> [!CAUTION]
> Do **NOT** invent or guess a remote repository URL. Obtain the confirmed repository URL from your Git hosting organization before pushing.
