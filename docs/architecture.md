# ZIMO Groups — Enterprise Web Architecture Specification
**Document Version:** 1.0.0 (Phase 0 Planning Baseline)  
**Classification:** Corporate Architecture Document  
**Target Platform:** ZIMO Groups Corporate Portal, ZIMO Estate, ZIMO Networks, Careers Hub & Enterprise Admin Dashboards

---

## 1. Executive Summary & Existing Project Alignment

### 1.1 Existing Workspace Inspection
* **Framework:** 
  * Frontend: React 18, Vite 8, TypeScript 5.7, Tailwind CSS 3.4, React Router DOM 7.3, Lucide React.
  * Backend: Node.js 24, Express 4.21, TypeScript 5.7, Zod 3.24, Helmet 8.0, CORS, Morgan.
  * Shared: Central TypeScript models and domain enums in `/shared/types/index.ts`.
* **Package Manager:** `npm` (v11.9.0) with clean monorepo scripts at workspace root.
* **Assets Inspection:**
  * Official ZIMO silver metallic logo: Currently pending user upload (placeholder slot active at `/public/brand/zimo-silver-metallic-logo.png` with strict zero-distortion fallback).
  * Zoho Careers screenshot: Not present in repository files; layout requirements (category filters, search, structured role/internship cards) have been designed natively following ZIMO brand guidelines.
* **Git State:** Git executable is not in the system environment PATH; version control is managed via manual snapshots and phased commit recommendations.
* **Conflicts with Proposed Architecture:** **Zero conflict.** The existing codebase cleanly establishes the foundation requested by the project rules, maintaining strict separation of concerns, zero-fabrication placeholders, and business rule enforcement.

---

## 2. Proposed System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Tier (Browser)"]
        UI["Public Portal\n(Home, About, Companies, Estate, Networks, Careers, Contact)"]
        EstateDash["Estate Admin Dashboard\n(/admin/*)"]
        HRDash["HR Dashboard\n(/hr/*)"]
    end

    subgraph CDN ["CDN / Edge Tier"]
        StaticAssets["Static Frontend Assets\n(Vite Build, HTML, CSS, JS, Brand Assets)"]
    end

    subgraph ServerTier ["Server Tier (Node.js + Express + TypeScript)"]
        APIGateway["Express API Server (/api)"]
        AuthModule["Auth & RBAC Middleware\n(JWT + HttpOnly Cookie)"]
        RateLimiter["Rate Limiting\n(express-rate-limit)"]
        Validation["Zod Validation Layer\n(Strict Geographic & Type Checks)"]
        EstateService["Estate Controller & Service"]
        CareersService["Careers & HR Controller"]
        ContactService["Corporate Communications Service"]
    end

    subgraph StorageTier ["Data & Object Storage Tier"]
        DB[(PostgreSQL Database\nTables, Foreign Keys, CHECK Constraints)]
        ObjectStorage["Local / S3-Compatible Storage\n(Property Images, Candidate Resumes)"]
        EmailGateway["SMTP / Transactional Email Service\n(Enquiry Alerts, Application Receipts)"]
    end

    Client --> CDN
    Client -->|HTTPS REST / JSON| APIGateway
    APIGateway --> RateLimiter --> AuthModule --> Validation
    Validation --> EstateService --> DB
    Validation --> CareersService --> DB
    Validation --> ContactService --> DB
    EstateService --> ObjectStorage
    CareersService --> ObjectStorage
    EstateService --> EmailGateway
    CareersService --> EmailGateway
```

### 2.1 Tier Rationale
1. **Frontend (React + Vite + TypeScript):**
   * Instant build times, strict static typing, and modular component hierarchy.
   * Tailwind CSS provides single-source design tokens enforcing deep violet (`#2E1065`), charcoal grey (`#1E293B`), light grey (`#F8FAFC`), and white (`#FFFFFF`).
2. **Backend (Node.js + Express + TypeScript):**
   * Lightweight, scalable API layer with high throughput for handling property inquiries, candidate applications, and administrative CRUD operations.
   * Zod ensures compile-time and runtime validation parity across client and server.
3. **Database (PostgreSQL 15+):**
   * Robust relational integrity required for transactional entities (users, roles, properties, applications, status history, audit logs).
   * Supports `CHECK` constraints to enforce business rules directly at the database engine level (e.g., location restricted exclusively to Viluppuram, Panruti, and Cuddalore).
   * Native JSONB support for dynamic property highlights and role responsibilities.
4. **File & Image Storage:**
   * High-resolution property photography (up to 10MB) and candidate resumes (PDF only, up to 5MB).
   * Development/Single VPS: Secure filesystem directory outside public webroot (`/uploads/resumes`, `/uploads/properties`), served via authenticated/signed URL streams.
   * Production/Cloud: Cloudflare R2 or AWS S3 bucket with strict private access ACLs.
5. **Authentication & Authorization:**
   * Stateless JWT stored in `HttpOnly`, `Secure`, `SameSite=Strict` cookies.
   * Scoped Role-Based Access Control (RBAC): `superadmin`, `estate_admin`, `hr_admin`.
6. **Transactional Email Service:**
   * Nodemailer integrated with corporate SMTP (or Amazon SES / Brevo / Resend) to instantly notify Estate and HR managers upon new submissions.

---

## 3. Page & Route Inventory

### 3.1 Public Routes
| Route | Page / Component | Purpose & Features |
| :--- | :--- | :--- |
| `/` | `Home.tsx` | Corporate landing page, hero with official logo slot, subsidiary breakdown, values, recent DEMO properties, careers callout. |
| `/about` | `About.tsx` | Corporate governance, mission, vision, ethical standards, leadership placeholders (`[OWNER TO CONFIRM]`). |
| `/companies` | `OurCompanies.tsx` | Subsidiary portfolio overview (ZIMO Estate & ZIMO Networks). |
| `/companies/estate` | `EstateLanding.tsx` | Dedicated ZIMO Estate portal, exclusive 3-district mandate explanation, filtered inventory preview. |
| `/companies/networks`| `NetworksLanding.tsx`| ZIMO Networks enterprise connectivity, structured cabling, routing, and SLA overview. |
| `/estate/properties` | `Properties.tsx` | Full property catalogue with multi-facet filters: location (strictly 3 cities), transaction type (Sale/Rent/Lease), category. |
| `/estate/properties/:id` | `PropertyDetails.tsx` | Detailed property view with image gallery, specs, DTCP/Patta status, interactive enquiry modal. |
| `/careers` | `Careers.tsx` | Careers landing inspired by modern enterprise job boards (Zoho layout inspiration, ZIMO brand tokens); searchable jobs and internships. |
| `/careers/jobs/:id` | `JobDetails.tsx` | Detailed job posting specifications, responsibilities, prerequisites. |
| `/careers/jobs/:id/apply` | `JobApplication.tsx` | Dedicated application flow with resume upload, qualifications, and portfolio links. |
| `/careers/internships` | `Internships.tsx` | Filtered directory of internship opportunities across corporate, estate, and tech divisions. |
| `/careers/internships/:id/apply`| `InternshipApplication.tsx` | Dedicated internship candidate intake form. |
| `/contact` | `Contact.tsx` | Corporate headquarters directory, branch service areas, division-specific routed inquiry form. |
| `*` (404) | `NotFound.tsx` | Accessible corporate 404 handler with navigation recovery links. |

### 3.2 Protected Routes (Staff & Administration)
| Route | Page / Component | Access Level | Purpose & Features |
| :--- | :--- | :--- | :--- |
| `/login` | `Login.tsx` | Public / Unauth | Secure corporate credentials login with MFA/rate-limit guard. |
| `/admin` | `AdminRedirect.tsx` | Authenticated | Directs user to their assigned dashboard based on role. |
| `/admin/estate/dashboard` | `EstateDashboard.tsx` | `superadmin`, `estate_admin` | Metrics: active listings, pending inquiries, sold/leased units in Viluppuram, Panruti, Cuddalore. |
| `/admin/estate/properties` | `AdminPropertiesList.tsx`| `superadmin`, `estate_admin` | Comprehensive listings table, status toggles, quick filters. |
| `/admin/estate/properties/new` | `PropertyForm.tsx` | `superadmin`, `estate_admin` | Property creation form enforcing 3-district constraint, price, and media upload. |
| `/admin/estate/properties/:id/edit` | `PropertyForm.tsx` | `superadmin`, `estate_admin` | Property modification and gallery management. |
| `/admin/estate/enquiries` | `AdminEnquiriesList.tsx` | `superadmin`, `estate_admin` | Property inquiries inbox, customer contact status (`Pending`, `Contacted`, `Closed`), internal notes. |
| `/hr/dashboard` | `HRDashboard.tsx` | `superadmin`, `hr_admin` | Metrics: open positions, internships, candidate pipeline counts. |
| `/hr/openings` | `AdminOpeningsList.tsx` | `superadmin`, `hr_admin` | Full CRUD for jobs and internships with Draft/Open/Closed status. |
| `/hr/openings/new` | `OpeningForm.tsx` | `superadmin`, `hr_admin` | Creation wizard for new career openings. |
| `/hr/applications` | `AdminApplicationsList.tsx`| `superadmin`, `hr_admin` | Kanban / Table view of applicants across screening stages. |
| `/hr/applications/:id` | `ApplicationDetail.tsx` | `superadmin`, `hr_admin` | Resume viewer, contact applicant, log status transitions with audit notes. |
| `/admin/audit-logs` | `AuditLogsView.tsx` | `superadmin` | Immutable log of administrative actions, logins, and status transitions. |

---

## 4. Database Schema & Relational Specifications

```mermaid
erDiagram
    ROLES ||--o{ USERS : assigns
    USERS ||--o{ PROPERTIES : creates
    USERS ||--o{ JOBS : posts
    USERS ||--o{ INTERNSHIPS : posts
    USERS ||--o{ AUDIT_LOGS : performs
    USERS ||--o{ APPLICATION_STATUS_HISTORY : updates

    PROPERTIES ||--o{ PROPERTY_IMAGES : contains
    PROPERTIES ||--o{ PROPERTY_ENQUIRIES : receives

    JOBS ||--o{ APPLICATIONS : receives
    INTERNSHIPS ||--o{ APPLICATIONS : receives

    APPLICATIONS ||--o{ APPLICATION_STATUS_HISTORY : tracks
```

### 4.1 Detailed Entity Definitions

#### 1. `roles`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `name`: VARCHAR(30) UNIQUE NOT NULL (`superadmin`, `estate_admin`, `hr_admin`)
* `description`: VARCHAR(255)
* `permissions`: JSONB NOT NULL DEFAULT '[]'::jsonb

#### 2. `users`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `role_id`: UUID NOT NULL (FK -> `roles.id` ON DELETE RESTRICT)
* `email`: VARCHAR(255) UNIQUE NOT NULL
* `password_hash`: VARCHAR(255) NOT NULL (Argon2id / bcrypt)
* `full_name`: VARCHAR(100) NOT NULL
* `is_active`: BOOLEAN NOT NULL DEFAULT true
* `last_login_at`: TIMESTAMPTZ
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Indexes:* `idx_users_email` (BTREE), `idx_users_role` (BTREE)

#### 3. `properties`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `title`: VARCHAR(200) NOT NULL
* `slug`: VARCHAR(220) UNIQUE NOT NULL
* `category`: VARCHAR(60) NOT NULL
* `transaction_type`: VARCHAR(20) NOT NULL
* `location`: VARCHAR(30) NOT NULL
* `address_summary`: VARCHAR(255) NOT NULL
* `state`: VARCHAR(30) NOT NULL DEFAULT 'Tamil Nadu'
* `country`: VARCHAR(30) NOT NULL DEFAULT 'India'
* `price_inr`: NUMERIC(12, 2) NOT NULL
* `price_display`: VARCHAR(50) NOT NULL
* `area_sqft`: NUMERIC(10, 2) NOT NULL
* `description`: TEXT NOT NULL
* `features`: JSONB NOT NULL DEFAULT '[]'::jsonb
* `status`: VARCHAR(30) NOT NULL DEFAULT 'Available'
* `is_demo`: BOOLEAN NOT NULL DEFAULT false
* `created_by`: UUID (FK -> `users.id` ON DELETE SET NULL)
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Constraints:*
  * `CHECK (location IN ('Viluppuram', 'Panruti', 'Cuddalore'))`
  * `CHECK (state = 'Tamil Nadu')`
  * `CHECK (country = 'India')`
  * `CHECK (transaction_type IN ('Sale', 'Rent', 'Lease'))`
  * `CHECK (category IN ('Residential Land / Plot', 'Commercial Land / Plot', 'Agricultural Land / Farm', 'Residential House / Villa', 'Commercial Building / Office', 'Industrial Plot', 'Warehouse / Godown', 'Apartment / Flat'))`
  * `CHECK (status IN ('Available', 'Under Negotiation', 'Sold', 'Leased'))`
  * `CHECK (price_inr > 0)`
  * `CHECK (area_sqft > 0)`
* *Indexes:* `idx_properties_loc_type_cat` (`location`, `transaction_type`, `category`), `idx_properties_status` (`status`), `idx_properties_is_demo` (`is_demo`)

#### 4. `property_images`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `property_id`: UUID NOT NULL (FK -> `properties.id` ON DELETE CASCADE)
* `image_url`: VARCHAR(500) NOT NULL
* `caption`: VARCHAR(150)
* `display_order`: INT NOT NULL DEFAULT 0
* `is_cover`: BOOLEAN NOT NULL DEFAULT false
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Indexes:* `idx_property_images_property_id` (BTREE)

#### 5. `property_enquiries`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `property_id`: UUID (FK -> `properties.id` ON DELETE SET NULL)
* `property_title`: VARCHAR(200)
* `full_name`: VARCHAR(100) NOT NULL
* `email`: VARCHAR(255) NOT NULL
* `phone`: VARCHAR(20) NOT NULL
* `target_location`: VARCHAR(30) NOT NULL
* `interested_category`: VARCHAR(60) NOT NULL
* `interested_transaction_type`: VARCHAR(20) NOT NULL
* `message`: TEXT
* `status`: VARCHAR(20) NOT NULL DEFAULT 'Pending'
* `internal_notes`: TEXT
* `assigned_to`: UUID (FK -> `users.id` ON DELETE SET NULL)
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Constraints:*
  * `CHECK (target_location IN ('Viluppuram', 'Panruti', 'Cuddalore'))`
  * `CHECK (status IN ('Pending', 'Contacted', 'Closed'))`
* *Indexes:* `idx_property_enquiries_status` (BTREE), `idx_property_enquiries_created_at` (BTREE)

#### 6. `jobs`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `title`: VARCHAR(150) NOT NULL
* `slug`: VARCHAR(180) UNIQUE NOT NULL
* `division`: VARCHAR(60) NOT NULL
* `department`: VARCHAR(80) NOT NULL
* `location`: VARCHAR(100) NOT NULL
* `workplace_type`: VARCHAR(20) NOT NULL
* `experience_level`: VARCHAR(50) NOT NULL
* `summary`: TEXT NOT NULL
* `responsibilities`: JSONB NOT NULL DEFAULT '[]'::jsonb
* `requirements`: JSONB NOT NULL DEFAULT '[]'::jsonb
* `status`: VARCHAR(20) NOT NULL DEFAULT 'Open'
* `is_demo`: BOOLEAN NOT NULL DEFAULT false
* `created_by`: UUID (FK -> `users.id` ON DELETE SET NULL)
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Constraints:*
  * `CHECK (division IN ('ZIMO Groups Corporate', 'ZIMO Estate', 'ZIMO Networks'))`
  * `CHECK (workplace_type IN ('On-site', 'Hybrid', 'Remote'))`
  * `CHECK (status IN ('Open', 'Closed', 'Draft'))`

#### 7. `internships`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `title`: VARCHAR(150) NOT NULL
* `slug`: VARCHAR(180) UNIQUE NOT NULL
* `division`: VARCHAR(60) NOT NULL
* `department`: VARCHAR(80) NOT NULL
* `location`: VARCHAR(100) NOT NULL
* `workplace_type`: VARCHAR(20) NOT NULL
* `duration_months`: INT NOT NULL
* `stipend_display`: VARCHAR(50) NOT NULL
* `summary`: TEXT NOT NULL
* `responsibilities`: JSONB NOT NULL DEFAULT '[]'::jsonb
* `requirements`: JSONB NOT NULL DEFAULT '[]'::jsonb
* `status`: VARCHAR(20) NOT NULL DEFAULT 'Open'
* `is_demo`: BOOLEAN NOT NULL DEFAULT false
* `created_by`: UUID (FK -> `users.id` ON DELETE SET NULL)
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Constraints:*
  * `CHECK (division IN ('ZIMO Groups Corporate', 'ZIMO Estate', 'ZIMO Networks'))`
  * `CHECK (workplace_type IN ('On-site', 'Hybrid', 'Remote'))`
  * `CHECK (status IN ('Open', 'Closed', 'Draft'))`
  * `CHECK (duration_months > 0)`

#### 8. `applications`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `opening_type`: VARCHAR(20) NOT NULL
* `opening_id`: UUID NOT NULL
* `opening_title`: VARCHAR(150) NOT NULL
* `division`: VARCHAR(60) NOT NULL
* `full_name`: VARCHAR(100) NOT NULL
* `email`: VARCHAR(255) NOT NULL
* `phone`: VARCHAR(20) NOT NULL
* `experience_years`: NUMERIC(4, 1) NOT NULL DEFAULT 0
* `highest_education`: VARCHAR(100) NOT NULL
* `portfolio_url`: VARCHAR(300)
* `cover_letter`: TEXT
* `resume_file_url`: VARCHAR(500)
* `status`: VARCHAR(30) NOT NULL DEFAULT 'Received'
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Constraints:*
  * `CHECK (opening_type IN ('job', 'internship'))`
  * `CHECK (status IN ('Received', 'Screening', 'Interview', 'Offered', 'Rejected'))`
* *Indexes:* `idx_applications_opening` (`opening_type`, `opening_id`), `idx_applications_status` (`status`)

#### 9. `application_status_history`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `application_id`: UUID NOT NULL (FK -> `applications.id` ON DELETE CASCADE)
* `from_status`: VARCHAR(30) NOT NULL
* `to_status`: VARCHAR(30) NOT NULL
* `notes`: TEXT
* `changed_by`: UUID NOT NULL (FK -> `users.id` ON DELETE RESTRICT)
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Indexes:* `idx_app_history_app_id` (BTREE)

#### 10. `contact_enquiries`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `full_name`: VARCHAR(100) NOT NULL
* `email`: VARCHAR(255) NOT NULL
* `phone`: VARCHAR(20) NOT NULL
* `subject`: VARCHAR(150) NOT NULL
* `division_interest`: VARCHAR(30) NOT NULL
* `message`: TEXT NOT NULL
* `status`: VARCHAR(20) NOT NULL DEFAULT 'New'
* `internal_notes`: TEXT
* `assigned_to`: UUID (FK -> `users.id` ON DELETE SET NULL)
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Constraints:*
  * `CHECK (division_interest IN ('General', 'ZIMO Estate', 'ZIMO Networks', 'Careers'))`
  * `CHECK (status IN ('New', 'In Review', 'Resolved'))`

#### 11. `audit_logs`
* `id`: UUID (Primary Key, default `gen_random_uuid()`)
* `user_id`: UUID (FK -> `users.id` ON DELETE SET NULL)
* `action`: VARCHAR(50) NOT NULL
* `entity_type`: VARCHAR(50) NOT NULL
* `entity_id`: VARCHAR(100) NOT NULL
* `old_values`: JSONB
* `new_values`: JSONB
* `ip_address`: VARCHAR(45)
* `user_agent`: TEXT
* `created_at`: TIMESTAMPTZ NOT NULL DEFAULT NOW()
* *Indexes:* `idx_audit_logs_user` (BTREE), `idx_audit_logs_entity` (`entity_type`, `entity_id`), `idx_audit_logs_created` (BTREE)

---

## 5. Proposed Folder Structure

```text
zimo-groups-website/
├── docs/
│   ├── architecture.md               # Complete architectural blueprint (this file)
│   └── open-questions.md             # Client confirmation questions & checklist
├── shared/
│   └── types/
│       ├── index.ts                  # Shared TypeScript interfaces & models
│       ├── businessRules.ts          # Centralized location & transaction constraints
│       └── apiContracts.ts           # DTOs and API request/response definitions
├── client/
│   ├── public/
│   │   ├── brand/
│   │   │   ├── zimo-silver-metallic-logo.png  # User-supplied official metallic logo
│   │   │   ├── favicon.svg          # Brand favicon
│   │   │   └── README.md             # Asset upload rules
│   │   └── robots.txt
│   ├── src/
│   │   ├── assets/                   # Non-brand static graphic helpers
│   │   ├── components/
│   │   │   ├── common/               # OfficialLogo, Badges, Buttons, Cards, Modals
│   │   │   ├── layout/               # Navbar, Footer, MainLayout, AdminSidebar
│   │   │   ├── estate/               # PropertyCard, LocationFilter, EnquiryModal
│   │   │   ├── careers/              # JobCard, InternshipCard, ApplicationModal
│   │   │   └── admin/                # MetricCards, DataTable, StatusSelect, AuditTable
│   │   ├── config/
│   │   │   ├── siteContent.ts        # Central unconfirmed copy with [OWNER TO CONFIRM]
│   │   │   └── demoData.ts           # Explicitly labeled DEMO properties & openings
│   │   ├── context/
│   │   │   └── AuthContext.tsx       # Authentication & role session provider
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useDebounce.ts
│   │   ├── pages/
│   │   │   ├── public/               # Home, About, OurCompanies, Estate, Networks, Properties, Careers, Contact
│   │   │   ├── admin/                # EstateDashboard, PropertiesCRUD, EnquiriesManager
│   │   │   ├── hr/                   # HRDashboard, OpeningsCRUD, ApplicationsPipeline
│   │   │   └── auth/                 # Login
│   │   ├── services/                 # API client wrapper using fetch
│   │   ├── App.tsx                   # Public & Protected route definitions
│   │   ├── main.tsx                  # React entry point
│   │   └── index.css                 # Tailwind layers & metallic styling
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js            # Brand color tokens & responsive breakpoints
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts           # PostgreSQL pg-pool client
│   │   │   └── env.ts                # Validated environment variables
│   │   ├── controllers/
│   │   │   ├── authController.ts     # Staff authentication & session handling
│   │   │   ├── estateController.ts   # Property listings and inquiries
│   │   │   ├── careersController.ts  # Jobs, internships, and candidate applications
│   │   │   └── contactController.ts  # Corporate communication dispatch
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts     # JWT verification & RBAC enforcement
│   │   │   ├── rateLimiter.ts        # Route-level rate limiting
│   │   │   └── uploadMiddleware.ts   # Multer file validation (PDF/Images)
│   │   ├── migrations/               # SQL DDL migrations with CHECK constraints
│   │   ├── routes/
│   │   │   ├── apiRoutes.ts          # Public router
│   │   │   ├── adminRoutes.ts        # Estate admin protected router
│   │   │   └── hrRoutes.ts           # HR protected router
│   │   ├── services/
│   │   │   ├── emailService.ts       # Automated transaction email triggers
│   │   │   └── auditService.ts       # Structured audit log recorder
│   │   ├── validators/
│   │   │   ├── estateValidators.ts   # Zod: Viluppuram, Panruti, Cuddalore boundary
│   │   │   ├── careerValidators.ts   # Zod: Candidate application inputs
│   │   │   └── contactValidators.ts  # Zod: Contact message schema
│   │   └── server.ts                 # Express initialization
│   ├── .env.example                  # Strictly placeholder config
│   ├── package.json
│   └── tsconfig.json
├── scripts/
│   ├── test-runner.js                # Core business rule and API integration suite
│   └── responsive-test.js            # Headless Chrome/Edge 6-viewport automated tester
└── package.json                      # Root workspace scripts
```

---

## 6. Security, Privacy & Data Governance

### 6.1 Authentication & Session Security
* **Password Hashing:** Passwords hashed with Argon2id (or bcrypt with minimum cost factor 12).
* **Token Architecture:** Short-lived access tokens (15 minutes) paired with rotating refresh tokens (7 days) stored exclusively in `HttpOnly`, `SameSite=Strict`, `Secure` cookies to prevent XSS credential theft.
* **Brute-Force Defense:** Rate limiting on `/api/auth/login` allowing max 5 attempts per 15-minute window per IP. Account lockouts after repeated failures.

### 6.2 Role-Based Access Control (RBAC)
* Explicit permission gates on all API endpoints:
  * `estate_admin`: Access restricted to `/api/admin/estate/*` (cannot access HR or superadmin routes).
  * `hr_admin`: Access restricted to `/api/hr/*` (cannot alter real estate inventory or view estate inquiries).
  * `superadmin`: Unrestricted visibility including `/api/admin/audit-logs`.

### 6.3 File Upload Security
* **File Type Strictness:** Resumes accepted **strictly as PDF** (`application/pdf`). Magic bytes inspected to prevent renamed executables.
* **Size Quotas:** Resumes capped at 5MB; property images capped at 10MB.
* **Storage Isolation:** Uploads stored in a dedicated directory outside public web server roots with randomized UUID filenames (e.g., `resume-uuidv4.pdf`).

### 6.4 Rate Limiting & DoS Protection
* Public submission routes (`/api/estate/enquiries`, `/api/careers/applications`, `/api/contact`) bounded to max 10 requests per hour per IP.
* Global Express middleware configured with `helmet` for HTTP header security (HSTS, CSP, X-Frame-Options).

### 6.5 Data Privacy & Retention Policy (DPDP Act 2023 Compliance)
* **Purpose Limitation:** Candidate and buyer data collected exclusively for transaction evaluation and hiring.
* **Retention Schedule:**
  * Property Inquiries: Retained for 12 months after closure, then anonymized.
  * Job/Internship Applications: Retained for 6 months (pending client policy confirmation), then securely purged from database and disk.
  * Audit Logs: Retained for 24 months for regulatory traceability.

---

## 7. Testing Strategy

```mermaid
flowchart LR
    Unit["Unit Testing\n(Zod Schemas, Business Rules)"] --> Integration["Integration Testing\n(Express Routes, Postgres Constraints)"]
    Integration --> Responsive["Responsive Testing\n(Puppeteer at 320, 375, 768, 1024, 1366, 1920)"]
    Responsive --> A11y["Accessibility (a11y)\n(WCAG 2.1 AA, Focus, Screen Readers)"]
    A11y --> E2E["End-to-End Testing\n(Inquiry flow, HR pipeline, Estate CRUD)"]
```

1. **Unit Tests:**
   * Pure functions, date formatting, price display formatting, geographic constraint checks.
2. **Integration Tests (`scripts/test-runner.js`):**
   * Real HTTP requests validating all API endpoints.
   * Testing negative scenarios: Rejection of inquiries with locations outside Viluppuram, Panruti, and Cuddalore.
   * Separation tests: Ensuring property category cannot be merged into transaction type.
3. **Automated Responsive Viewport Tests (`scripts/responsive-test.js`):**
   * Programmatic headless browser testing across all 6 mandatory breakpoints:
     * 320px (Small Mobile)
     * 375px (Standard Mobile)
     * 768px (Tablet)
     * 1024px (Small Desktop)
     * 1366px (Standard Laptop)
     * 1920px (Widescreen Full HD)
   * Asserting `document.documentElement.scrollWidth <= window.innerWidth` across every route with zero horizontal overflow.
4. **Accessibility (WCAG 2.1 AA):**
   * Validated semantic HTML elements (`header`, `nav`, `main`, `footer`, `section`, `article`).
   * Skip-to-content links, visible focus outlines, ARIA labels on all modal dialogs and dropdown buttons.

---

## 8. Deployment Requirements & Hostinger Compatibility Analysis

### 8.1 The Hostinger Compatibility Question

Hostinger offers three distinct tiers with fundamentally different architectural capabilities:

| Hosting Tier | Node.js Runtime Support | PostgreSQL Support | Custom Daemons / Background Tasks | Verdict for ZIMO Groups Full-Stack |
| :--- | :--- | :--- | :--- | :--- |
| **Shared / Web Hosting** (Single / Premium / Business) | Limited / Incompatible (primarily PHP/MySQL; Node.js is severely restricted or unavailable on standard shared plans) | **NO** (Only MySQL/MariaDB is available on standard cPanel/hPanel shared plans) | **NO** (Cron jobs only, no persistent processes) | ❌ **Incompatible** for custom Node.js + Express + PostgreSQL full-stack architecture without rewriting backend in PHP/MySQL or deploying frontend statically with external cloud API. |
| **Cloud Hosting** (Cloud Startup / Professional) | Supported on select plans with Node.js selector | **Limited** (Mostly MySQL by default; PostgreSQL requires custom configuration or external DB) | Limited | ⚠️ **Conditionally Viable** (requires careful plan verification). |
| **Hostinger VPS** (KVM 1 / KVM 2 / KVM 4) | **Full root access** (any Node.js version, PM2, Docker, NGINX reverse proxy) | **Full Native Support** (PostgreSQL 15/16 installed directly with full constraint support) | **Full Support** | ✅ **RECOMMENDED**: Full compatibility with React, Express, PostgreSQL, secure file storage, and automated deployment. |

### 8.2 Recommended Deployment Architectures

#### Option A: Hostinger KVM VPS (All-In-One Unified Deployment — Most Cost-Effective)
* **OS:** Ubuntu 22.04 / 24.04 LTS on Hostinger VPS.
* **Web Server:** NGINX as reverse proxy and SSL termination (Let's Encrypt Certbot).
  * Serves built static frontend from `/var/www/zimo-client/dist`.
  * Proxies `/api/*` to Node.js backend running on `localhost:5000` managed via PM2.
* **Database:** Native PostgreSQL instance on `localhost:5432` with automated daily pg_dump backups.
* **Storage:** Local isolated folder `/var/data/zimo-uploads/` with NGINX protected alias.

#### Option B: Decoupled Cloud Deployment (If Hostinger Shared Hosting is Already Purchased)
* If the owner already owns a **Shared Web Hosting** plan on Hostinger:
  1. Frontend: Build Vite static files (`dist/`) and deploy directly to Hostinger Public_HTML via FTP or Git deployment.
  2. Backend: Deploy Express + TypeScript API to a specialized Node hosting provider (e.g. Render, Railway, DigitalOcean App Platform, or VPS).
  3. Database: Managed PostgreSQL (e.g. Neon, Supabase, or Railway Postgres).

*(Note: Owner will confirm their exact active Hostinger subscription tier in `docs/open-questions.md`.)*

