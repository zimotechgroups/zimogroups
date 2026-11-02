import React from 'react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SEO } from '../components/common/SEO';

export const Privacy: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen">
      <SEO
        title="Privacy Notice & Data Protection Policy | ZIMO Groups"
        description="Learn how ZIMO Groups collects, processes, and protects your personal data in accordance with statutory requirements and our 180-day retention schedule."
        canonicalPath="/privacy"
      />
      <PageHero
        title="Privacy Notice & Data Protection Policy"
        subtitle="Our commitment to transparent, lawful, and confidential handling of your personal data."
        badge="Legal & Privacy Compliance"
      />

      <Section className="py-12 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Section 1: Introduction & Data Controller */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              1. Data Controller and Governance
            </h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              This Privacy Notice explains how <strong>ZIMO Groups</strong> and its operating
              divisions (<strong>ZIMO Estate</strong> and <strong>ZIMO Networks</strong>) collect,
              use, store, and safeguard your personal information when you interact with our
              corporate portal, apply for employment or internships, or submit property and
              networking service enquiries.
            </p>
            <p className="text-slate-700 leading-relaxed">
              <strong>Controller Details:</strong> ZIMO Groups corporate headquarters, [OWNER TO CONFIRM: Head Office Address Line 1], Tamil Nadu, India. For all privacy, data access, or erasure inquiries, reach out to our privacy officer at{' '}
              <a
                href="mailto:privacy@zimogroups.com"
                className="text-amber-800 hover:text-amber-900 font-medium underline"
              >
                privacy@zimogroups.com [OWNER TO CONFIRM]
              </a>.
            </p>
          </div>

          {/* Section 2: Specific Purpose Statements */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              2. Specific Purpose Statements & Legal Bases
            </h2>
            <p className="text-slate-700 leading-relaxed mb-6">
              In accordance with data minimization principles, we only collect the minimum information strictly necessary to process your request. We do not sell, rent, or lease your personal information to third parties.
            </p>

            <div className="space-y-6">
              <div className="border-l-4 border-amber-500 pl-4 py-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  A. Estate Property Inquiries
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <strong>Data Collected:</strong> Full name, mobile number, email address, target property ID, and optional requirement note.
                  <br />
                  <strong>Purpose:</strong> To coordinate site inspections, verify ownership records, and communicate transaction details strictly within the approved jurisdictions of Viluppuram, Panruti, and Cuddalore.
                  <br />
                  <strong>Legal Basis:</strong> Explicit user consent and pre-contractual customer request.
                </p>
              </div>

              <div className="border-l-4 border-blue-500 pl-4 py-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  B. ZIMO Networks Enterprise Inquiries
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <strong>Data Collected:</strong> Name, work email, organization name (optional), service category of interest, and project description.
                  <br />
                  <strong>Purpose:</strong> To prepare technical architectural proposals and schedule engineering scoping discussions.
                  <br />
                  <strong>Legal Basis:</strong> Legitimate business interest and prospective client consent.
                </p>
              </div>

              <div className="border-l-4 border-emerald-500 pl-4 py-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  C. Careers & Job Applications
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <strong>Data Collected:</strong> Candidate name, verified email, Indian phone number, education credentials, employment history, technical skills, and resume document (PDF or DOCX format).
                  <br />
                  <strong>Purpose:</strong> Candidate evaluation, recruitment matching, qualifications verification, and scheduling interviews.
                  <br />
                  <strong>Legal Basis:</strong> Candidate consent and evaluation for potential employment contract.
                </p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4 py-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  D. Internship Applications
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <strong>Data Collected:</strong> Student name, educational institution details, degree, academic skills, contact numbers, and CV/resume.
                  <br />
                  <strong>Purpose:</strong> Shortlisting candidates for practical engineering or real estate field apprenticeships.
                  <br />
                  <strong>Legal Basis:</strong> Candidate consent.
                </p>
              </div>

              <div className="border-l-4 border-slate-500 pl-4 py-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                  E. General Corporate Inquiries & Secretariat Contact
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <strong>Data Collected:</strong> Name, email address, subject line, message text.
                  <br />
                  <strong>Purpose:</strong> Resolving public correspondence and routing questions to the relevant group executive.
                  <br />
                  <strong>Legal Basis:</strong> Legitimate business communication.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Data Retention & Purge Procedure */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              3. Configurable Data Retention & Automated Purge Policy
            </h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              We retain personal data only for as long as necessary to fulfill the purposes for which it was gathered:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-700 mb-6">
              <li>
                <strong>Recruitment & Candidate Resumes:</strong> Retained for exactly <strong>180 days</strong> from the submission date (or as configured by corporate policy). Upon expiration of the 180-day retention window, applicant identifiers are sanitized, and stored resume files are deleted through our administrative purge procedure.
              </li>
              <li>
                <strong>Property and General Enquiries:</strong> Retained for up to 12 months for customer service continuity, after which inactive inquiries are archived and soft-deleted.
              </li>
              <li>
                <strong>Security Audit Logs:</strong> Access logs, failed login tracking, and role action records are stored for 365 days for compliance, fraud prevention, and security auditing.
              </li>
            </ul>
          </div>

          {/* Section 4: Storage Security & Access Control */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              4. Storage Security & Technical Safeguards
            </h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              All personal data collected across our web properties is protected using rigorous technical and operational controls:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h3 className="font-bold text-slate-900 mb-1">Private File Vaults</h3>
                <p>
                  Resumes and candidate documents are stored strictly in private directories outside the public web root. Documents are never accessible via public URLs and require authenticated, role-verified authorization to stream.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h3 className="font-bold text-slate-900 mb-1">Encrypted Credentials</h3>
                <p>
                  All administrator passwords are salted and hashed using bcrypt with adaptive cost factors. Default credentials are prohibited.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h3 className="font-bold text-slate-900 mb-1">Strict RBAC Isolation</h3>
                <p>
                  Role-based access control prevents unauthorized access. Estate managers cannot view candidate resumes; HR auditors cannot alter property portfolios.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h3 className="font-bold text-slate-900 mb-1">Encrypted Transmission</h3>
                <p>
                  All data in transit is encrypted using TLS 1.3/HTTPS with HTTP Strict Transport Security (HSTS) and Content Security Policy (CSP) headers.
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: Individual Rights */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              5. Your Rights as a Data Subject
            </h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Under applicable data protection legislation and corporate policy, you have the following rights:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-slate-700 mb-6">
              <li><strong>Right of Access:</strong> You may request a copy of the personal information we hold about you.</li>
              <li><strong>Right to Rectification:</strong> You may request that incorrect or incomplete data be corrected.</li>
              <li><strong>Right to Erasure ("Right to be Forgotten"):</strong> You may request deletion of your candidate submission or inquiry record prior to the 180-day retention window.</li>
              <li><strong>Right to Withdraw Consent:</strong> You may withdraw your consent for future communications at any time.</li>
            </ul>
            <p className="text-slate-700 leading-relaxed">
              To exercise any of these rights, please submit a written request with your application reference ID to{' '}
              <a href="mailto:privacy@zimogroups.com" className="text-amber-800 hover:text-amber-900 font-medium underline">
                privacy@zimogroups.com [OWNER TO CONFIRM]
              </a>.
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
};
export default Privacy;

