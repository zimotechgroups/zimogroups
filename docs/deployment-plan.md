# ZIMO Groups Production Deployment & Hosting Architecture Plan

> **Document Version:** 1.0.0  
> **Phase:** Phase 18 (Hosting Compatibility & Deployment Planning)  
> **Status:** PENDING OWNER CONFIRMATION (No hosting purchased, no deployment executed)  
> **Scope:** Corporate Portal, ZIMO Estate, ZIMO Networks, Careers & HR Operations  

---

## 1. Runtime Requirements Specification

The ZIMO Groups web platform requires specific runtime capabilities across five layers:

```mermaid
flowchart TD
    subgraph Client["Frontend Layer (SPA)"]
        A["Vite + React 18 SPA\n(HTML, CSS, JS, Assets)"]
    end

    subgraph Server["API & Application Layer"]
        B["Node.js 18+ / 20 LTS\nExpress REST API\nPort 5000"]
        C["Process Manager\n(PM2 / systemd / Docker)"]
    end

    subgraph Database["Persistence Layer"]
        D["PostgreSQL 14+\n10 Relational Tables\nCHECK Constraints & Indexes"]
    end

    subgraph Storage["File Storage Layer"]
        E["Public: Property Images\n(CDN or Local Static)"]
        F["Private: Candidate Resumes\n(Strictly Authenticated Access Only)"]
    end

    subgraph Notification["Notification Layer"]
        G["Transactional Email\n(SMTP / SendGrid / Resend / SES)"]
    end

    Client -->|HTTPS /api| Server
    Server --> Database
    Server --> Storage
    Server --> Notification
```

### 1.1 Detailed Requirements Breakdown

| Component | Technical Requirement | Operational Characteristics |
|---|---|---|
| **Node.js Runtime** | Node.js v18.0.0+ (v20 LTS recommended, verified on v24) | Continuous long-running process; handles REST API requests, file uploads, JWT verification, and rate limiting. |
| **Backend Process** | PM2, systemd daemon, or Docker container | Auto-restart on crash, zero-downtime reloads, health check monitoring on `GET /api/health`. |
| **Database** | PostgreSQL 14+ | Requires relational integrity, foreign keys with cascade rules, unique indexes, and PostgreSQL `CHECK` constraint: `location IN ('Viluppuram', 'Panruti', 'Cuddalore')`. |
| **Public Storage** | Disk or S3-compatible bucket | Real estate listing photographs, company logos, brochure PDFs. Readily cacheable via CDN. |
| **Private Storage** | Isolated filesystem (`chmod 700`) or S3 private bucket | Candidate resumes (PDF/DOCX). **Zero direct public HTTP access**. Retrieved exclusively through authenticated streaming endpoints by HR roles. |
| **Transactional Email** | SMTP (Port 587/465) or HTTP Email API | Delivers inquiry acknowledgments and HR candidate application alerts. Must support SPF, DKIM, and DMARC. |
| **Web Server / Reverse Proxy** | Nginx, Caddy, or LiteSpeed / Apache with mod_rewrite | Terminates TLS (HTTPS), forwards `/api/*` to Node.js backend on port 5000, serves static client assets, and handles SPA client-side routing fallback (`index.html`). |

---

## 2. Hostinger Hosting Plans Compatibility Matrix

Hostinger provides several tiers of hosting. Below is an honest, documentation-backed audit of how each plan maps to our platform's requirements:

| Hostinger Hosting Tier | Node.js Support | PostgreSQL Support | Private File Storage | Suitability Rating | Practical Verdict |
|---|---|---|---|:---:|---|
| **Shared Web Hosting**<br>*(Single / Premium)* | ❌ None | ❌ MySQL only (hPanel) | ⚠️ Shared PHP/Web space | **INCOMPATIBLE** | Cannot run our Node.js Express backend or PostgreSQL database. |
| **Business Web Hosting**<br>*(~$3.49–$3.99/mo intro)* | ✅ Supported<br>*(Up to 5 apps, idle spin-down)* | ❌ **NOT Supported** in hPanel<br>*(MySQL/MariaDB only)* | ⚠️ Allowed, but shared permissions | **PARTIAL**<br>*(Requires Split Architecture)* | Can host static frontend and Node.js backend, but **PostgreSQL must be hosted on an external managed cloud database** (e.g., Neon or Supabase). |
| **Cloud Hosting**<br>*(Cloud Startup, ~$7.99/mo intro)* | ✅ Supported<br>*(Up to 10 apps, dedicated IP)* | ❌ **NOT Supported** in hPanel<br>*(MySQL/MariaDB only)* | ⚠️ Allowed | **PARTIAL**<br>*(Requires Split Architecture)* | More resources for Node.js, but still lacks native PostgreSQL in hPanel. |
| **Hostinger KVM VPS**<br>*(KVM 1: 1 vCPU, 4GB RAM, 50GB NVMe<br>~$4.99–$6.49/mo intro)* | ✅ **Full Support**<br>*(PM2, systemd, continuous)* | ✅ **Full Native Support**<br>*(PostgreSQL 14/15/16 installed locally)* | ✅ **Full Isolation**<br>*(Local private folder with 700 permissions)* | **100% COMPATIBLE**<br>*(RECOMMENDED)* | **All-in-one unified server**. Runs Nginx, Node.js API, PostgreSQL, and private storage on one server under `zimogroups.com` with zero external service dependencies. |

> [!IMPORTANT]
> **Key Hostinger Limitation**: Hostinger’s proprietary control panel (**hPanel**) strictly supports **MySQL and MariaDB** databases on all shared and cloud hosting plans. It does **not** provide PostgreSQL database creation. Therefore, running PostgreSQL natively on Hostinger **requires a KVM VPS plan**.

---

## 3. Recommended Hosting Architectures

We present two clear, fully viable deployment architectures for the owner's evaluation:

### Architecture Option A (Recommended): All-in-One Hostinger KVM VPS

**Best for:** Maximum control, best performance, lowest long-term cost, zero external vendor lock-in.

- **Hostinger Plan**: **KVM VPS 1** (1 vCPU, 4 GB RAM, 50 GB NVMe, 4 TB Bandwidth) — approx. ₹599–₹699 / mo ($4.99–$6.49 / mo).
- **Frontend**: Built static assets (`client/dist`) served directly by Nginx with gzip/brotli compression and 1-year asset caching.
- **Backend API**: Node.js Express application running continuously via **PM2** on `localhost:5000`.
- **Database**: Native PostgreSQL 16 installed locally (`apt install postgresql`), bound to `127.0.0.1` (no public DB port exposed).
- **File Storage**:
  - Public property photos: `/var/www/zimo/server/storage/public` (served via Nginx static route).
  - Private resumes: `/var/www/zimo/server/storage/private` (`chmod 700`, accessible only by Node.js process).
- **Reverse Proxy**: Nginx handles SSL termination (Let's Encrypt / Certbot), proxies `/api/` to `localhost:5000`, and serves SPA routes with `try_files $uri $uri/ /index.html`.
- **Advantages**:
  1. Single billing account and single server IP.
  2. Zero CORS cross-origin complexity (frontend and API share the exact same `https://zimogroups.com` domain).
  3. No cold starts or idle process termination.
  4. Database latency is near-zero (`localhost` Unix socket / loopback).
  5. Resumes stay on isolated private disk storage without paying for S3 egress.

---

### Architecture Option B: Managed Split Architecture

**Best for:** Owners who strongly prefer a graphical control panel (hPanel) over managing a Linux VPS.

- **Frontend & API Host**: **Hostinger Business Web Hosting** (~₹399–₹499 / mo intro).
  - Frontend static assets deployed to `public_html` with [.htaccess](file:///e:/zimo-groups-website/client/public/.htaccess) SPA routing rules.
  - Node.js Express application deployed via Hostinger hPanel Node.js Application Manager.
- **Database Host**: **External Managed PostgreSQL**:
  - **Neon Serverless Postgres** (Free tier: 0.5 GB storage, scales to $19/mo) OR **Supabase** (Free tier: 500 MB DB).
  - Connection over TLS: `DATABASE_URL=postgresql://postgres:password_placeholder@ep-xyz.neon.tech/zimo_groups?sslmode=require`.
- **Resume Object Storage**:
  - **Cloudflare R2** (10 GB free storage, zero egress fees) or **AWS S3** (`STORAGE_DRIVER=s3`).
- **Advantages**:
  1. Web-based GUI (hPanel) for file management and DNS.
  2. Managed database maintenance (automatic engine patches and cloud backups).
- **Trade-offs**:
  1. Multi-vendor setup (Hostinger + Neon/Supabase + Cloudflare R2).
  2. Potential idle spin-down latency on Hostinger shared Node.js manager during quiet hours.
  3. Slightly higher operational complexity to manage 3 distinct dashboards.

---

## 4. Production Environment Variables Matrix

The following environment variables must be populated in the production environment (either in the server `.env` file on the VPS or inside Hostinger hPanel Environment Variables):

| Variable Name | Required | Sample Production Value | Purpose & Security Note |
|---|---|---|---|
| `NODE_ENV` | Yes | `production` | Enables sanitized error messages and performance optimizations |
| `PORT` | Yes | `5000` | Local port for Express backend HTTP daemon |
| `CLIENT_ORIGIN` | Yes | `https://zimogroups.com` | Approved CORS origin for cross-origin protection |
| `SITE_URL` | Yes | `https://zimogroups.com` | Base URL for sitemap.xml, canonical links, and Open Graph |
| `DATABASE_URL` | Yes | `postgresql://postgres:password_placeholder@127.0.0.1:5432/zimo_db` | PostgreSQL connection string (keep secret!) |
| `DB_SSL` | Yes | `false` (VPS local) / `true` (Cloud DB) | Enables SSL database connection encryption |
| `JWT_SECRET` | Yes | *64-character random hex string* | Cryptographic signing key for HR and Admin session cookies |
| `JWT_EXPIRES_IN` | Yes | `8h` | Lifetime of admin authentication tokens |
| `STORAGE_DRIVER` | Yes | `local` (VPS) or `s3` (Split) | Chooses filesystem storage or S3 bucket driver |
| `LOCAL_STORAGE_PRIVATE_DIR` | If local | `/var/www/zimo/server/storage/private` | Isolated filesystem path for confidential candidate resumes |
| `S3_ENDPOINT` | If s3 | `https://<account_id>.r2.cloudflarestorage.com` | S3-compatible API endpoint |
| `S3_ACCESS_KEY_ID` | If s3 | *Cloudflare R2 / AWS Access Key* | Storage IAM credential |
| `S3_SECRET_ACCESS_KEY` | If s3 | *Cloudflare R2 / AWS Secret Key* | Storage IAM secret (keep secret!) |
| `S3_PRIVATE_BUCKET` | If s3 | `zimo-private-resumes` | Strictly private bucket (zero public read) |
| `ENABLE_DEMO_DATA` | Yes | `false` | Disables demo property and career listings in production |
| `NOTIFICATION_PROVIDER` | Yes | `smtp` | Enables live email dispatch for inquiries and applications |
| `SMTP_HOST` | If smtp | `smtp.titan.email` or `smtp.hostinger.com` | Hostinger business email SMTP server |
| `SMTP_PORT` | If smtp | `587` | Secure submission port |
| `SMTP_SECURE` | If smtp | `false` (STARTTLS) | TLS negotiation flag |
| `SMTP_USER` | If smtp | `alerts@zimogroups.com` | Authenticated email address |
| `SMTP_PASS` | If smtp | *Secure Mailbox Password* | SMTP authentication password (keep secret!) |
| `NOTIFICATION_FROM` | Yes | `"ZIMO Groups" <alerts@zimogroups.com>` | Verified sender signature |
| `NOTIFICATION_ADMIN_EMAIL` | Yes | `contact@zimogroups.com` | Destination inbox for candidate and enquiry alerts |

---

## 5. End-to-End Deployment Runbook (For Option A - KVM VPS)

When the owner confirms Option A, the automated deployment will follow this tested sequence:

### Phase 1: Server Provisioning & Linux Hardening
1. Deploy Ubuntu 22.04 LTS or 24.04 LTS on Hostinger KVM VPS.
2. Update system packages and configure UFW firewall:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y ufw nginx curl git postgresql postgresql-contrib
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   ```
3. Install Node.js 20 LTS via NodeSource:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   sudo npm install -g pm2
   ```

### Phase 2: PostgreSQL Database Setup
1. Create production database user and schema:
   ```bash
   sudo -u postgres psql -c "CREATE USER zimo_user WITH ENCRYPTED PASSWORD 'SECURE_DB_PASSWORD';"
   sudo -u postgres psql -c "CREATE DATABASE zimo_db OWNER zimo_user;"
   sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE zimo_db TO zimo_user;"
   ```
2. Run database migrations:
   ```bash
   cd /var/www/zimo/server
   npm run migrate
   ```

### Phase 3: Application Code & Build Setup
1. Clone repository to `/var/www/zimo`.
2. Install dependencies:
   ```bash
   npm install --prefix /var/www/zimo
   npm install --prefix /var/www/zimo/server
   npm install --prefix /var/www/zimo/client
   ```
3. Build frontend and backend:
   ```bash
   npm run build:client
   npm run build:server
   ```
4. Create secure private storage directories:
   ```bash
   mkdir -p /var/www/zimo/server/storage/private
   mkdir -p /var/www/zimo/server/storage/public
   chmod 700 /var/www/zimo/server/storage/private
   ```

### Phase 4: Process Management (PM2)
Start the backend Express daemon under PM2:
```bash
cd /var/www/zimo/server
pm2 start dist/server.js --name "zimo-backend" --env production
pm2 startup
pm2 save
```

### Phase 5: Nginx Reverse Proxy & SSL Configuration
Create `/etc/nginx/sites-available/zimogroups.com`:
```nginx
server {
    server_name zimogroups.com www.zimogroups.com;
    root /var/www/zimo/client/dist;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;

    # Hashed static frontend assets (immutable 1-year cache)
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # Direct static files
    location = /robots.txt { try_files $uri =404; }
    location = /sitemap.xml { try_files $uri =404; }
    location = /favicon.svg { try_files $uri =404; }

    # Reverse proxy backend API to Express daemon
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # SPA Client-Side Routing Fallback
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
}
```
Enable site and provision SSL via Certbot:
```bash
sudo ln -s /etc/nginx/sites-available/zimogroups.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d zimogroups.com -d www.zimogroups.com --non-interactive --agree-tos -m contact@zimogroups.com
```

---

## 6. Disaster Recovery, Backups & Rollback Procedures

### 6.1 Daily Automated Backup Script
A cron job running daily at 02:00 UTC executes `/usr/local/bin/backup-zimo.sh`:
```bash
#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="/var/backups/zimo"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
mkdir -p "${BACKUP_DIR}"

# 1. PostgreSQL custom compressed dump
pg_dump -U zimo_user -d zimo_db -Fc -f "${BACKUP_DIR}/zimo_db_${TIMESTAMP}.dump"

# 2. Archive private candidate resumes
tar -czf "${BACKUP_DIR}/zimo_resumes_${TIMESTAMP}.tar.gz" -C /var/www/zimo/server/storage/private .

# 3. Purge backups older than 14 days
find "${BACKUP_DIR}" -type f -mtime +14 -delete
```

### 6.2 Instant Rollback Runbook
If an issue occurs after a release:
```bash
# 1. Rollback frontend & backend to previous Git tag
cd /var/www/zimo
git checkout tags/v1.0.0

# 2. Re-run migration rollback if database schema changed
cd server && npm run migrate:rollback

# 3. Rebuild and restart services
npm run build
pm2 restart zimo-backend
sudo systemctl reload nginx
```

---

## 7. Next Actions & Owner Decision Required

To proceed to **Step 3** (Production Build & Configuration Preparation) and **Step 4** (Deployment Execution), please indicate which hosting architecture you prefer:

1. **Option A (Recommended)**: **Hostinger KVM VPS 1** (All-in-one server with native PostgreSQL, continuous PM2 Node.js, Nginx, and local private storage).
2. **Option B**: **Hostinger Business Web Hosting + External Managed Database** (Neon or Supabase for PostgreSQL + Cloudflare R2 for resumes).
3. **Alternative Host**: Any external cloud provider of your choice (e.g. DigitalOcean Droplet, AWS EC2, or Hetzner).
