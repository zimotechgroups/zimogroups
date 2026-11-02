# ZIMO Groups - Shared Notification Architecture & Provider Setup

This document specifies the operational design, security constraints, and provider configuration for the **ZIMO Groups Shared Notification Service** (`server/src/services/notificationService.ts`), consolidated in Phase 14.

---

## 1. Architectural Principles

1. **Single Unified Engine**: All corporate notification workflows route through `NotificationService`. There is zero duplicated email logic or rogue `nodemailer`/`fetch` calls across routes.
2. **Persistence First (Non-Blocking Failure)**: User submissions (contact messages, property enquiries, job applications, internship applications, project consultations) are **always saved to persistent storage before** notification dispatch is attempted.
3. **Resilience & Fault Isolation**: If an external email provider suffers a timeout, connection drop, or authentication failure, the user's submission remains preserved in the database. The record status is marked `notificationStatus: 'failed'`, and the API returns HTTP 201 with the generated Reference ID.
4. **Truth in Delivery**: The system never reports an email as `"sent"` unless the provider has explicitly confirmed receipt. When disabled or failed, the exact status is reflected.
5. **Data Minimization (PII Protection)**: In compliance with enterprise privacy standards, notification emails contain **only** reference identifiers and links to the authenticated administrative dashboard. Sensitive applicant phone numbers, home addresses, cover letters, and resume attachments are **never** transmitted over plain email.
6. **Anti-Header Injection**: All header inputs (`to`, `from`, `subject`) are rigorously stripped of Carriage Return (`\r`), Line Feed (`\n`), Tab (`\t`), and Null bytes (`\0`) to protect against SMTP injection attacks.

---

## 2. Supported Notification Events

The notification engine supports five canonical events across ZIMO Groups business units:

| Event Identifier | Triggering Source | Reference Format | Target Dashboard Link | Scope / Division |
|---|---|---|---|---|
| `new_job_application` | `POST /api/careers/jobs/:id/applications` | `ZIMO-JOB-YYYY-XXXXXX` | `/hr/applications` | ZIMO Careers / HR |
| `new_internship_application` | `POST /api/internships/applications` | `INT-APP-YYYY-XXXXXX` | `/hr/applications` | ZIMO Talent Acquisition |
| `new_property_enquiry` | `POST /api/estate/properties/:id/enquiry` | `ENQ-XXXXXX` | `/admin/estate` | ZIMO Estate (Viluppuram, Panruti, Cuddalore) |
| `new_contact_enquiry` | `POST /api/contact` | `ZIMO-CONT-YYYY-XXXXXX` | `/admin/enquiries` | Corporate Secretariat |
| `new_project_enquiry` | `POST /api/networks/enquiry` | `NET-ENQ-XXXXXX` | `/admin/networks` | ZIMO Networks Technical Scoping |

---

## 3. Data Minimization & Email Structure

Every outbound notification conforms to the minimal data disclosure specification:

### Standard Minimized Text Template
```text
======================================================
  ZIMO GROUPS - OPERATIONAL NOTIFICATION DESK        
======================================================

Event: New General Contact Inquiry
Reference Identifier: ZIMO-CONT-2026-A1B2C3
Operational Scope: Division: Corporate Secretariat | Topic: Commercial inquiry
Timestamp: 2026-11-02T14:30:00.000Z

[DATA PROTECTION ADVISORY]:
In strict compliance with ZIMO Groups Data Protection and Minimization
policies, personal contact details and applicant submissions are omitted
from unencrypted email notifications.

Access the authenticated administrative portal to review full details:
https://zimogroups.com/admin/enquiries

======================================================
This is an automated operational dispatch. Do not reply directly.
```

### Prohibited Content in Emails
- Submitter / Candidate phone numbers
- Candidate educational / employment history
- Physical / Residential addresses
- Uploaded candidate resumes or identity attachments
- Full un-sanitized message text containing potential sensitive PII

---

## 4. Email Header Injection Mitigation

SMTP header injection occurs when untrusted user input containing `\r` or `\n` is concatenated into email headers, allowing an attacker to inject `Bcc:`, `Cc:`, or alter message recipients.

### Defense Implementation
```typescript
export function sanitizeEmailHeader(value: string): string {
  if (!value) return '';
  return value.replace(/[\r\n\t\0]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function detectHeaderInjection(value: string): boolean {
  return /[\r\n\0]/.test(value);
}
```
All header fields undergo this sanitization prior to envelope construction.

---

## 5. Provider Setup & Configuration

The notification engine is configured exclusively via environment variables:

### Environment Variables Matrix

| Variable | Type | Default | Description |
|---|---|---|---|
| `EMAIL_PROVIDER` | `mock` \| `smtp` \| `api` | `mock` | Selected delivery engine. |
| `ENABLE_EMAIL_NOTIFICATIONS` | `boolean` | `true` | Master feature flag for outbound notifications. |
| `SIMULATE_EMAIL_FAILURE` | `boolean` | `false` | Testing hook to verify fallback when provider is offline. |
| `ADMIN_NOTIFICATION_EMAIL` | `string` | `admin@zimogroups.com` | Internal corporate desk receiving notifications. |
| `SMTP_HOST` | `string` | *(unset)* | Hostname of SMTP relay server. |
| `SMTP_PORT` | `number` | `587` | Port for SMTP relay (587 for STARTTLS, 465 for SSL). |
| `SMTP_USER` | `string` | *(unset)* | Username / Access Key for SMTP authentication. |
| `SMTP_PASS` | `string` | *(unset)* | Password / Secret for SMTP authentication. |
| `SMTP_FROM` | `string` | `notifications@zimogroups.com` | Approved RFC-compliant sender address. |
| `CLIENT_ORIGIN` | `string` | `http://localhost:5173` | Base URL used to build dashboard links in emails. |

---

### Setup Modes

#### 1. Safe Mock Mode (Default for Local Development & CI)
In `mock` mode, **zero network calls are executed**. Notifications are safely logged to the operational console and stored in an in-memory mailbox array accessible for automated testing:
```bash
EMAIL_PROVIDER=mock
ENABLE_EMAIL_NOTIFICATIONS=true
SIMULATE_EMAIL_FAILURE=false
```

Inspect stored mock dispatches during test executions:
```typescript
import { notificationService } from '../server/src/services/notificationService.js';

const sent = notificationService.getSentNotifications();
const lastMessage = notificationService.getLastNotification();
notificationService.clearSentNotifications();
```

#### 2. SMTP Provider Setup (Standard Relay)
For private SMTP relays (e.g., Postfix, Amazon SES SMTP, Mailgun, SendGrid SMTP):
```bash
EMAIL_PROVIDER=smtp
ENABLE_EMAIL_NOTIFICATIONS=true
SMTP_HOST=email-smtp.ap-south-1.amazonaws.com
SMTP_PORT=587
SMTP_USER=AKIAEXAMPLEUSER123
SMTP_PASS=BSecretPasswordKeyXYZ
SMTP_FROM=notifications@zimogroups.com
ADMIN_NOTIFICATION_EMAIL=desk@zimogroups.com
```

#### 3. API Provider Setup (HTTPS Webhooks / SDK)
For serverless or containerized setups using REST APIs (e.g., Resend, Sendgrid, Postmark):
```bash
EMAIL_PROVIDER=api
ENABLE_EMAIL_NOTIFICATIONS=true
EMAIL_API_KEY=re_1234567890abcdef
EMAIL_API_PROVIDER=resend
SMTP_FROM=notifications@zimogroups.com
ADMIN_NOTIFICATION_EMAIL=desk@zimogroups.com
```

---

## 6. Failure Recovery & Error Semantics

```mermaid
flowchart TD
    A["Public Form Submitted"] --> B["Validate Input (Zod)"]
    B -->|Invalid| C["HTTP 400 Bad Request"]
    B -->|Valid| D["Save to Repository / Database"]
    D -->|DB Error| E["HTTP 500 (Retry Guidance)"]
    D -->|Saved Successfully| F["Invoke notificationService.sendNotification()"]
    F -->|Provider Success| G["Mark notificationStatus: 'sent'"]
    F -->|Provider Timeout / Failure| H["Mark notificationStatus: 'failed' + Log Warning"]
    F -->|Notifications Disabled| I["Mark notificationStatus: 'disabled'"]
    G --> J["Return HTTP 201 with Reference ID"]
    H --> J
    I --> J
```

- **Saved Record Intact**: Notice that steps `G`, `H`, and `I` all proceed to `J`. The user receives their valid tracking code (`ZIMO-CONT-...`, `ZIMO-JOB-...`, etc.) even if the notification provider fails.
- **Admin Review**: Inquiries with `notificationStatus: 'failed'` remain accessible in the admin portals (`/admin/estate`, `/admin/enquiries`, `/hr/applications`) for manual review.

---

## 7. Verification & Automated Test Commands

Run the Phase 14 test suite to verify all notification criteria:
```bash
# Run Phase 14 test suite
npm run test:phase14

# Run full cross-phase regression matrix
npm run test:all
```

