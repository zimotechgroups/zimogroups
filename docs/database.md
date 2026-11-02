# ZIMO Groups Database & Storage Architecture

This document describes the relational database schema, data integrity constraints, migration workflows, backup/restore procedures, file storage abstraction, and API standards consolidated in **Phase 12**.

---

## 1. Architecture Overview

- **RDBMS Engine:** PostgreSQL 16+ (Local test execution supported via native `@electric-sql/pglite` WASM engine).
- **Migration & Query Builder:** Knex.js with typed SQL query generation and parameterized execution.
- **Transactions:** `runInTransaction(trx => ...)` ensuring atomic multi-row consistency for applications, status histories, property updates, and audit logging.
- **Storage Subsystem:** Dual-driver storage abstraction (`IStorageService`) with isolated public media buckets and strictly private, authenticated candidate resume vaults.
- **Strict Geographic Invariant:** Property locations are enforced at the database level via PostgreSQL `CHECK` constraints restricted strictly to:
  1. `Viluppuram`
  2. `Panruti`
  3. `Cuddalore`

---

## 2. Entity-Relationship & Schema Catalog

The database schema comprises **13 relational tables** with explicit foreign keys, cascading rules, unique indexes, and auditability.

```
                    +--------------------+
                    |       roles        |
                    +---------+----------+
                              | 1
                              |
                              | N
                    +---------v----------+       1:N       +----------------------+
                    |       users        +----------------->      audit_logs      |
                    +----+---------+-----+                 +----------------------+
                         |         |
      1:N (created_by)   |         | 1:N (created_by)
                         |         |
+------------------------v--+   +--v-----------------------+   +----------------------+
|        properties         |   |          jobs            |   |     internships      |
+------------+--------------+   +------------+-------------+   +-----------+----------+
             | 1                             | 1                           | 1
             |                               |                             |
             | N                             | N                           | N
+------------v--------------+   +------------v-----------------------------v----------+
|      property_images      |   |                    applications                     |
+---------------------------+   +--------------------------+--------------------------+
                                                           | 1
+---------------------------+                              |
|    property_enquiries     |            +-----------------+-----------------+
+---------------------------+            | 1:N                               | 1:N
                                +--------v-------------------+   +-----------v----------+
+---------------------------+   | application_status_history |   | application_recruitment_notes |
|     contact_enquiries     |   +----------------------------+   +----------------------+
+---------------------------+
                                +----------------------------+
                                |     project_enquiries      |
                                +----------------------------+
```

### Table Specifications

#### 1. `roles`
System access roles for role-based access control (RBAC).
- `id` (VARCHAR(64), PK)
- `name` (VARCHAR(64), UNIQUE, NOT NULL): `super_admin`, `estate_manager`, `hr_manager`, `hr_viewer`, etc.
- `description` (TEXT)
- `created_at`, `updated_at` (TIMESTAMPTZ)

#### 2. `users`
Authenticated administrative accounts with hashed credentials.
- `id` (VARCHAR(64), PK)
- `email` (VARCHAR(255), UNIQUE, NOT NULL)
- `password_hash` (VARCHAR(255), NOT NULL) — Argon2/Bcrypt hash
- `name` (VARCHAR(255), NOT NULL)
- `role_id` (VARCHAR(64), FK -> `roles.id`, ON DELETE RESTRICT)
- `is_active` (BOOLEAN, DEFAULT true)
- `deleted_at` (TIMESTAMPTZ, NULLable) — Soft delete
- `created_at`, `updated_at` (TIMESTAMPTZ)

#### 3. `properties`
ZIMO Estate real estate listings.
- `id` (VARCHAR(64), PK) — e.g., `ZIMO-PROP-VIL-001`
- `title` (VARCHAR(255), NOT NULL)
- `category` (VARCHAR(64), NOT NULL) — `CHECK (category IN ('Residential', 'Commercial', 'Industrial', 'Agricultural', 'Mixed-use', 'Transportation and infrastructure', 'Recreational and open-space land'))`
- `transaction_type` (VARCHAR(32), NOT NULL) — `CHECK (transaction_type IN ('Sale', 'Rent', 'Lease'))`
- `location` (VARCHAR(64), NOT NULL) — **`CHECK (location IN ('Viluppuram', 'Panruti', 'Cuddalore'))`**
- `address_summary` (VARCHAR(255))
- `state` (VARCHAR(64), DEFAULT 'Tamil Nadu')
- `country` (VARCHAR(64), DEFAULT 'India')
- `land_area` (NUMERIC(14, 2), NOT NULL)
- `area_unit` (VARCHAR(32), NOT NULL) — `CHECK (area_unit IN ('sq.ft', 'cent', 'acre', 'ground', 'sq.meter'))`
- `area_sq_ft` (NUMERIC(14, 2))
- `price` (NUMERIC(14, 2))
- `price_prefix` (VARCHAR(32))
- `is_price_negotiable` (BOOLEAN, DEFAULT false)
- `description` (TEXT, NOT NULL)
- `status` (VARCHAR(32), NOT NULL, DEFAULT 'draft') — `CHECK (status IN ('draft', 'published', 'sold', 'rented', 'leased', 'archived'))`
- `is_demo` (BOOLEAN, DEFAULT false)
- `created_by` (VARCHAR(64), FK -> `users.id`, NULLable)
- `published_at`, `deleted_at` (TIMESTAMPTZ)
- `created_at`, `updated_at` (TIMESTAMPTZ)
- **Indexes:** `location`, `category`, `transaction_type`, `status`, `created_at`, `is_demo`

#### 4. `property_images`
Image gallery metadata for estate listings.
- `id` (VARCHAR(64), PK)
- `property_id` (VARCHAR(64), FK -> `properties.id`, ON DELETE CASCADE)
- `url` (VARCHAR(512), NOT NULL)
- `storage_path` (VARCHAR(512), NOT NULL)
- `mime_type` (VARCHAR(64), NOT NULL)
- `size_bytes` (INTEGER, NOT NULL)
- `alt_text` (VARCHAR(255), NOT NULL)
- `display_order` (INTEGER, DEFAULT 0)
- `is_primary` (BOOLEAN, DEFAULT false)
- `created_at` (TIMESTAMPTZ)

#### 5. `property_enquiries`
Customer enquiries for estate properties.
- `id` (VARCHAR(64), PK)
- `property_id` (VARCHAR(64), FK -> `properties.id`, ON DELETE CASCADE)
- `property_title` (VARCHAR(255), NOT NULL)
- `location` (VARCHAR(64), NOT NULL) — **`CHECK (location IN ('Viluppuram', 'Panruti', 'Cuddalore'))`**
- `full_name` (VARCHAR(128), NOT NULL)
- `email` (VARCHAR(255), NOT NULL)
- `mobile` (VARCHAR(32), NOT NULL)
- `message` (TEXT)
- `status` (VARCHAR(32), DEFAULT 'new') — `CHECK (status IN ('new', 'contacted', 'qualified', 'closed', 'archived'))`
- `consent_given` (BOOLEAN, NOT NULL)
- `ip_hash` (VARCHAR(128))
- `created_at`, `updated_at` (TIMESTAMPTZ)

#### 6. `jobs`
Career job vacancies.
- `id` (VARCHAR(64), PK) — e.g., `ZIMO-JOB-NET-001`
- `title` (VARCHAR(255), NOT NULL)
- `company` (VARCHAR(64), NOT NULL) — `CHECK (company IN ('ZIMO Groups', 'ZIMO Estate', 'ZIMO Networks'))`
- `department` (VARCHAR(64), NOT NULL)
- `workplace_type` (VARCHAR(32), NOT NULL) — `CHECK (workplace_type IN ('On-site', 'Hybrid', 'Remote'))`
- `location` (VARCHAR(128), NOT NULL)
- `employment_type` (VARCHAR(32), NOT NULL) — `CHECK (employment_type IN ('Full-time', 'Part-time', 'Contract', 'Internship'))`
- `experience_level` (VARCHAR(64), NOT NULL)
- `description` (TEXT, NOT NULL)
- `requirements` (JSONB, NOT NULL, DEFAULT '[]')
- `responsibilities` (JSONB, NOT NULL, DEFAULT '[]')
- `status` (VARCHAR(32), DEFAULT 'draft') — `CHECK (status IN ('draft', 'published', 'closed', 'archived'))`
- `application_deadline` (TIMESTAMPTZ, NULLable)
- `is_demo` (BOOLEAN, DEFAULT false)
- `created_by` (VARCHAR(64), FK -> `users.id`, NULLable)
- `deleted_at`, `created_at`, `updated_at` (TIMESTAMPTZ)

#### 7. `internships`
Internship listings for ZIMO Estate and ZIMO Networks.
- `id` (VARCHAR(64), PK) — e.g., `ZIMO-INT-2026-001`
- `title` (VARCHAR(255), NOT NULL)
- `division` (VARCHAR(64), NOT NULL) — `CHECK (division IN ('ZIMO Groups', 'ZIMO Estate', 'ZIMO Networks'))`
- `duration` (VARCHAR(64), NOT NULL)
- `work_mode` (VARCHAR(32), NOT NULL) — `CHECK (work_mode IN ('On-site', 'Hybrid', 'Remote'))`
- `location` (VARCHAR(128), NOT NULL)
- `stipend` (VARCHAR(128), NULLable)
- `eligibility` (TEXT, NOT NULL)
- `skills` (JSONB, NOT NULL, DEFAULT '[]')
- `responsibilities` (JSONB, NOT NULL, DEFAULT '[]')
- `status` (VARCHAR(32), DEFAULT 'draft') — `CHECK (status IN ('draft', 'published', 'closed', 'archived'))`
- `deadline` (TIMESTAMPTZ, NULLable)
- `is_demo` (BOOLEAN, DEFAULT false)
- `created_by` (VARCHAR(64), FK -> `users.id`, NULLable)
- `deleted_at`, `created_at`, `updated_at` (TIMESTAMPTZ)

#### 8. `applications`
Unified candidate submissions for jobs and internships.
- `id` (VARCHAR(64), PK)
- `reference_number` (VARCHAR(64), UNIQUE, NOT NULL) — e.g., `ZIMO-APP-2026-XXXXXX`
- `target_type` (VARCHAR(32), NOT NULL) — `CHECK (target_type IN ('job', 'internship'))`
- `target_id` (VARCHAR(64), NOT NULL)
- `target_title` (VARCHAR(255), NOT NULL)
- `candidate_name` (VARCHAR(128), NOT NULL)
- `candidate_email` (VARCHAR(255), NOT NULL)
- `candidate_phone` (VARCHAR(32), NOT NULL)
- `education` (TEXT, NOT NULL)
- `experience_summary` (TEXT)
- `skills` (JSONB, NOT NULL, DEFAULT '[]')
- `resume_file_path` (VARCHAR(512), NOT NULL) — Private storage path
- `resume_file_name` (VARCHAR(255), NOT NULL) — Original filename
- `resume_mime_type` (VARCHAR(64), NOT NULL)
- `resume_file_size` (INTEGER, NOT NULL)
- `portfolio_url` (VARCHAR(512))
- `linkedin_url` (VARCHAR(512))
- `current_status` (VARCHAR(32), NOT NULL, DEFAULT 'submitted') — `CHECK (current_status IN ('submitted', 'under_review', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn'))`
- `consent_given` (BOOLEAN, NOT NULL)
- `retention_policy_ack` (BOOLEAN, NOT NULL, DEFAULT true)
- `created_at`, `updated_at` (TIMESTAMPTZ)
- **Constraint:** `applications_unique_submission` (`candidate_email`, `target_id`, `target_type`)

#### 9. `application_status_history`
Audit timeline of all recruitment candidate status transitions.
- `id` (VARCHAR(64), PK)
- `application_id` (VARCHAR(64), FK -> `applications.id`, ON DELETE CASCADE)
- `from_status` (VARCHAR(32))
- `to_status` (VARCHAR(32), NOT NULL)
- `changed_by_user_id` (VARCHAR(64), FK -> `users.id`, NULLable)
- `notes` (TEXT)
- `created_at` (TIMESTAMPTZ)

#### 10. `application_recruitment_notes`
Internal HR evaluator notes and interview feedback.
- `id` (VARCHAR(64), PK)
- `application_id` (VARCHAR(64), FK -> `applications.id`, ON DELETE CASCADE)
- `author_user_id` (VARCHAR(64), FK -> `users.id`, ON DELETE RESTRICT)
- `author_name` (VARCHAR(128), NOT NULL)
- `content` (TEXT, NOT NULL)
- `created_at` (TIMESTAMPTZ)

#### 11. `contact_enquiries`
General corporate enquiries from the ZIMO Groups portal.
- `id` (VARCHAR(64), PK)
- `name` (VARCHAR(128), NOT NULL)
- `email` (VARCHAR(255), NOT NULL)
- `subject` (VARCHAR(255), NOT NULL)
- `message` (TEXT, NOT NULL)
- `ip_hash` (VARCHAR(128))
- `created_at` (TIMESTAMPTZ)

#### 12. `project_enquiries`
Enterprise project enquiries for ZIMO Networks software services.
- `id` (VARCHAR(64), PK)
- `name` (VARCHAR(128), NOT NULL)
- `email` (VARCHAR(255), NOT NULL)
- `organization` (VARCHAR(128))
- `service_of_interest` (VARCHAR(64), NOT NULL)
- `project_description` (TEXT, NOT NULL)
- `consent_given` (BOOLEAN, NOT NULL)
- `ip_hash` (VARCHAR(128))
- `created_at` (TIMESTAMPTZ)

#### 13. `audit_logs`
Immutable compliance and security activity log.
- `id` (VARCHAR(64), PK)
- `actor_id` (VARCHAR(64), FK -> `users.id`, NULLable)
- `actor_email` (VARCHAR(255), NOT NULL)
- `action` (VARCHAR(128), NOT NULL)
- `entity_type` (VARCHAR(64), NOT NULL)
- `entity_id` (VARCHAR(64), NOT NULL)
- `details` (JSONB, NOT NULL, DEFAULT '{}')
- `ip_address` (VARCHAR(64))
- `created_at` (TIMESTAMPTZ)

---

## 3. Migration Commands & Lifecycle

All migration files reside in `/server/migrations/` and use Knex.

### Running Migrations
Applies all pending migrations up to the latest version:
```bash
# From workspace root
npm run migrate

# Or directly in server package
cd server && npm run migrate
```

### Rolling Back Migrations
Rolls back the last migration batch:
```bash
# From workspace root
npm run migrate:rollback

# Or directly in server package
cd server && npm run migrate:rollback
```

### Seeding Development Demo Data
Seeds test roles, mock administrator logins, and demo properties strictly flagged with `is_demo = true` and `[DEMO]`:
```bash
# From workspace root
npm run db:seed
```

> [!CAUTION]
> The database seeder contains a strict runtime guard:
> `if (process.env.NODE_ENV === 'production') throw new Error('SECURITY VIOLATION...');`
> Running the seed script in production will immediately abort.

---

## 4. Database Backup & Restore Procedures

### Production Backup (`pg_dump`)

Backups should be executed via a dedicated cron job or deployment pipeline using PostgreSQL's directory or custom compressed format.

#### 1. Compressed Snapshot Backup (Recommended)
```bash
# Set connection credentials
export PGPASSWORD="your_secure_db_password"

# Create compressed dump with timestamp
pg_dump \
  --host=db.zimogroups.com \
  --port=5432 \
  --username=zimo_db_admin \
  --dbname=zimo_production \
  --format=custom \
  --blobs \
  --verbose \
  --file=/var/backups/zimo/zimo_db_$(date +%Y%m%d_%H%M%S).dump
```

#### 2. Automated Daily Backup Shell Script
```bash
#!/bin/bash
set -e
BACKUP_DIR="/var/backups/zimo"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/zimo_prod_${TIMESTAMP}.dump"

mkdir -p ${BACKUP_DIR}

# Generate compressed custom archive
pg_dump -Fc -h localhost -U zimo_app -d zimo_production > "${BACKUP_FILE}"

# Encrypt backup (optional, highly recommended for compliance)
gpg --batch --yes -c --passphrase "${BACKUP_ENCRYPTION_KEY}" "${BACKUP_FILE}"
rm "${BACKUP_FILE}"

# Keep last 30 days of archives, purge older files
find ${BACKUP_DIR} -name "zimo_prod_*.dump.gpg" -mtime +30 -delete

echo "ZIMO database backup completed: ${BACKUP_FILE}.gpg"
```

### Production Restore (`pg_restore`)

To restore a database snapshot into a clean target database:

```bash
# 1. Terminate active application connections
psql -U zimo_db_admin -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'zimo_production' AND pid <> pg_backend_pid();"

# 2. Restore using transaction and clean existing objects
pg_restore \
  --host=db.zimogroups.com \
  --port=5432 \
  --username=zimo_db_admin \
  --dbname=zimo_production \
  --clean \
  --if-exists \
  --exit-on-error \
  --single-transaction \
  --verbose \
  /var/backups/zimo/zimo_db_20261102_120000.dump
```

---

## 5. Storage Subsystem & Abstraction

Files are managed via the `IStorageService` interface in `server/src/services/storageService.ts`.

### Storage Drivers
1. **`LocalStorageService` (Default in `development` & `test`):**
   - Public assets: Stored in `./server/uploads/public/` (accessible via web router).
   - Private candidate resumes: Stored in `./server/uploads/private/` with strict path traversal guards. Never exposed through static file middleware; accessible only through authenticated, role-verified streaming endpoints (`/api/hr/applications/:id/resume`).
2. **`S3StorageService` (Default in `production`):**
   - Configurable for AWS S3, Cloudflare R2, MinIO, or Google Cloud Storage (S3-compatible XML API).
   - Public images uploaded with `ACL: 'public-read'` to `S3_BUCKET_PUBLIC`.
   - Candidate resumes uploaded with `ACL: 'private'` to `S3_BUCKET_PRIVATE`.
   - Resume downloads generated as short-lived pre-signed URLs (15-minute expiration) after verifying HR authorization.

### Driver Configuration (`.env`)
```env
STORAGE_DRIVER=s3
S3_ENDPOINT=https://s3.ap-south-1.amazonaws.com
S3_REGION=ap-south-1
S3_BUCKET_PUBLIC=zimo-public-assets
S3_BUCKET_PRIVATE=zimo-resumes-vault
S3_ACCESS_KEY_ID=AKIA...
S3_SECRET_ACCESS_KEY=wJalr...
```

---

## 6. API Envelope & Standardization Standards

All REST API endpoints conform to strict response conventions enforced via `server/src/middleware/apiStandards.ts`:

### Standard Success Response
```json
{
  "success": true,
  "message": "Resource created successfully",
  "data": { ... }
}
```

### Standard Paginated List Response
```json
{
  "success": true,
  "items": [ ... ],
  "total": 142,
  "page": 1,
  "limit": 10,
  "totalPages": 15
}
```

### Standard Error Response
```json
{
  "success": false,
  "error": "Request validation failed.",
  "issues": [
    {
      "field": "location",
      "message": "Property location must be Viluppuram, Panruti, or Cuddalore"
    }
  ]
}
```

### Error Masking in Production
When `NODE_ENV === 'production'`, the centralized error handler catches all unhandled database exceptions and logs detailed stack traces to the operational console, while sanitizing client-facing responses to:
```json
{
  "success": false,
  "error": "An internal operational error occurred. Our team has been notified."
}
```
Client responses **never** leak database connection strings, table names, SQL queries, or internal stack traces.

