# ZIMO Groups — Open Questions & Asset Supply Checklist
**Document Version:** 1.0.0 (Phase 0 Planning Baseline)  
**Status:** Awaiting Owner / Executive Input  
**Purpose:** Comprehensive list of required business facts, brand assets, operational policies, and infrastructure details needed to replace all `[OWNER TO CONFIRM]` placeholders and finalize deployment.

---

## 1. Brand & Visual Assets

| # | Item Required | Description & Format | Status | Expected Target Location |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | **Official ZIMO Silver Metallic Logo** | High-resolution PNG. Must be the exact official asset; will not be redrawn or altered. | **RESOLVED** (Phase 1) | Located at `C:\Users\kv240\Downloads\jpg.png`, copied byte-for-byte to `client/public/images/zimo-logo.png` |
| 1.2 | **Zoho Careers Screenshot** | Layout inspiration reference screenshot provided by owner for visual alignment. | **RESOLVED** (Phase 1) | Stored in `docs/references/zoho-careers-1.jpeg` and `zoho-careers-2.jpeg` |
| 1.3 | **Property Photography** | High-resolution real photos of actual properties in Viluppuram, Panruti, and Cuddalore (minimum 1920x1080, JPEG/WebP). | **PENDING** | To be uploaded via Estate Admin Dashboard or placed in `/uploads/properties` |
| 1.4 | **Leadership / Executive Photos** | Professional headshots of company directors/founders (if photos should accompany leadership bios). | **PENDING** | `client/public/brand/leadership/` |

---

## 2. Corporate Identity & Legal Copy

| # | Item Required | Current Placeholder in Code | Owner To Provide |
| :--- | :--- | :--- | :--- |
| 2.1 | **Official Corporate Tagline** | `[OWNER TO CONFIRM: Official Corporate Tagline]` | Confirmed brand tagline or slogan for hero banners. |
| 2.2 | **Company Founding Year** | `[OWNER TO CONFIRM: Year Founded]` | Year of formal incorporation or business commencement. |
| 2.3 | **Corporate Mission Statement** | `[OWNER TO CONFIRM: Official Company Mission Statement]` | Official text describing ZIMO Groups' core mission. |
| 2.4 | **Corporate Vision Statement** | `[OWNER TO CONFIRM: Official Company Vision Statement]` | Official text describing long-term vision. |
| 2.5 | **Leadership Names & Bios** | `[OWNER TO CONFIRM: Executive Name, Role, Bio]` | Full names, designations, and professional summaries of key directors. |
| 2.6 | **Company Milestones / History** | `[OWNER TO CONFIRM: Milestone Title, Year, Details]` | Key historical accomplishments or milestones to feature on About Us. |

---

## 3. Contact & Location Information

| # | Item Required | Current Placeholder in Code | Owner To Provide |
| :--- | :--- | :--- | :--- |
| 3.1 | **Registered Head Office Address** | `[OWNER TO CONFIRM: Head Office Address Line 1 & Line 2]` | Official postal address (Building name, Street, Taluk, PIN code). |
| 3.2 | **Corporate Phone Number** | `[OWNER TO CONFIRM: Official Corporate Phone Number]` | Official landline or corporate mobile number for customer inquiries. |
| 3.3 | **Corporate Desk Email** | `[OWNER TO CONFIRM: Official Corporate Email]` | Primary incoming email address (e.g. `info@zimogroups.com` or `contact@...`). |
| 3.4 | **Business Working Hours** | `[OWNER TO CONFIRM: Business Working Hours]` | Official working days and hours (e.g. `Mon – Sat: 9:00 AM – 6:30 PM`). |

---

## 4. Business Division Service Confirmations

### 4.1 ZIMO Estate
* [ ] **Approved Locations Confirmation:** Please confirm that no other taluks or districts besides **Viluppuram, Panruti, and Cuddalore** are to be accepted under any circumstances.
* [ ] **Documentation / Legal Advisory Scope:** Confirm whether ZIMO Estate offers Patta transfer assistance, DTCP layout approval consulting, or legal title verification services.
* [ ] **Commission / Fee Transparency Policy:** Should property listings indicate buyer brokerage terms or indicate "Direct from Owner"?
* [ ] **Real Property Callout:** Please provide the first batch of real property listings (Title, Location, Category, Transaction Type: Sale/Rent/Lease, Price, Area, Description) to replace DEMO records.

### 4.2 ZIMO Networks
* [x] **Specific Service & Product Portfolio [CONFIRMED BY OWNER]:**
  * **Business Model:** Technology services and product-based company.
  * **Software Solutions:** End-to-end custom software development, web & mobile applications (iOS/Android), and AI/ML solutions.
  * **Hardware & IoT:** IoT systems, embedded & automation solutions, electronic product development, and customized technology products.
  * **Lifecycle Services:** Project development, prototyping, product design, system integration, testing, deployment, and technical support.
  * **Student Training:** Structured technical internship opportunities, hands-on training, and practical project experience.
* [ ] **Coverage Scope for Networks:** Does ZIMO Networks also operate exclusively in Viluppuram, Panruti, and Cuddalore, or does it serve the broader Tamil Nadu / national region? (ZIMO Estate remains strictly confined to Viluppuram, Panruti, and Cuddalore).

---

## 5. Human Resources & Careers Policies

| # | Item Required | Description | Owner To Provide |
| :--- | :--- | :--- | :--- |
| 5.1 | **Dedicated HR Email Address** | Where should candidate alerts be routed? | e.g. `careers@zimogroups.com` or `hr@...` |
| 5.2 | **Real Job Openings** | Titles, department, division, experience required, location, and responsibilities to replace DEMO positions. | List of active openings. |
| 5.3 | **Real Internship Programs** | Details on student internships (duration, stipend range, eligibility, college partnerships). | List of active internship programs. |
| 5.4 | **Candidate Data Retention Policy** | Under India's Digital Personal Data Protection (DPDP) Act 2023, how long should applicant resumes and personal data be retained if not hired? (Standard recommendation: 6 months or 12 months with consent). | Confirm retention period (e.g., 6 months). |

---

## 6. Hosting, Domain & Technical Infrastructure

| # | Question / Item | Technical Context | Owner Decision Needed |
| :--- | :--- | :--- | :--- |
| 6.1 | **Domain Name** | What is the exact registered domain name for ZIMO Groups? | e.g. `zimogroups.com` / `zimogroups.in` |
| 6.2 | **DNS Management Provider** | Who manages the DNS zone records? | Cloudflare, Hostinger, GoDaddy, Namecheap, etc. |
| 6.3 | **Hostinger Plan Confirmation** | Which specific Hostinger plan do you currently own or plan to purchase? | **A)** Hostinger KVM VPS (Recommended for full Node+Postgres stack)<br>**B)** Hostinger Shared / Business Web Hosting (Requires decoupled backend or PHP proxy)<br>**C)** Hostinger Cloud Hosting |
| 6.4 | **Email Delivery Provider (SMTP)** | What service will dispatch contact form notifications and application receipts? | Hostinger Titan Email SMTP, Google Workspace SMTP, Amazon SES, or Brevo. |
| 6.5 | **Initial Administrator Credentials** | Email address for the initial Superadmin user to seed during database initialization. | Designated administrative email address. |

---

## 7. Submission Instructions
Please share the above assets and answers in our conversation turns. As you supply each confirmed item, we will directly update [`client/src/config/siteContent.ts`](file:///e:/zimo-groups-website/client/src/config/siteContent.ts), seed the database, and place official media assets into their dedicated paths without ever fabricating data.

