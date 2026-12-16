import React, { useState, useMemo } from 'react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SEO } from '../components/common/SEO';
import {
  buildBreadcrumbSchema,
  buildWebPageSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';
import {
  COMPANY_POLICIES,
  COMPANY_POLICY_METADATA,
  type CompanyPolicy,
} from '../config/companyPolicies';
import {
  FileText,
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Building2,
  Award,
  Layers,
  Filter,
} from 'lucide-react';

type PolicyCategory = 'All' | CompanyPolicy['category'];

export const Privacy: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'company-policies' | 'website-privacy'>('company-policies');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PolicyCategory>('All');
  const [expandedPolicyIds, setExpandedPolicyIds] = useState<Set<number>>(new Set([1, 2, 12, 13, 23, 27]));

  const categories: PolicyCategory[] = [
    'All',
    'Communication',
    'HR & People',
    'IT & Security',
    'Operations & Quality',
    'Governance & Conduct',
  ];

  const filteredPolicies = useMemo(() => {
    return COMPANY_POLICIES.filter((policy) => {
      const matchesCategory = selectedCategory === 'All' || policy.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        policy.title.toLowerCase().includes(q) ||
        policy.purpose.toLowerCase().includes(q) ||
        policy.procedures.some((p) => p.toLowerCase().includes(q)) ||
        policy.dos.some((d) => d.toLowerCase().includes(q)) ||
        policy.donts.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  const togglePolicy = (id: number) => {
    setExpandedPolicyIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedPolicyIds(new Set(COMPANY_POLICIES.map((p) => p.id)));
  };

  const collapseAll = () => {
    setExpandedPolicyIds(new Set());
  };

  const origin = resolveSiteOrigin();
  const privacyTitle = 'Company Policy Document & Privacy Notice | Zimo Pvt. Ltd. (ZIMO Groups)';
  const privacyDescription =
    'Official Zimo Pvt. Ltd. corporate policies, data protection standards, and visitor privacy notice governing ZIMO Estate and ZIMO Networks services.';
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Privacy & Policies', href: '/privacy' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      <SEO
        title={privacyTitle}
        description={privacyDescription}
        canonicalPath="/privacy"
        schema={[
          buildWebPageSchema({
            origin,
            path: '/privacy',
            name: privacyTitle,
            description: privacyDescription,
          }),
          buildBreadcrumbSchema(breadcrumbItems, origin, '/privacy'),
        ]}
      />
      <PageHero
        title="Company Policies & Privacy Notice"
        subtitle="Zimo Pvt. Ltd. Official Policy Document (Version 1.0) & Corporate Data Protection Notice."
        badge="Governance, Compliance & Privacy"
        breadcrumb={breadcrumbItems}
      />

      <Section className="py-8 md:py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Main Navigation Tabs */}
          <div className="bg-white rounded-xl p-2 border border-slate-200 shadow-sm flex flex-col sm-wide:flex-row gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('company-policies')}
              className={`flex-1 py-3 px-4 min-h-[44px] rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'company-policies'
                ? 'bg-brand-violet text-white shadow-subtle'
                : 'text-slate-600 hover:text-brand-violet hover:bg-slate-50'
                }`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Company Policy Document (45 Policies)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('website-privacy')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'website-privacy'
                ? 'bg-brand-violet text-white shadow-subtle'
                : 'text-slate-600 hover:text-brand-violet hover:bg-slate-50'
                }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Website Privacy Notice & Data Protection</span>
            </button>
          </div>

          {/* TAB 1: COMPANY POLICY DOCUMENT */}
          {activeTab === 'company-policies' && (
            <div className="space-y-6">
              {/* Document Metadata Banner */}
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-violet">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                      <span>{COMPANY_POLICY_METADATA.companyName}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mt-1">
                      {COMPANY_POLICY_METADATA.documentTitle}
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold self-start md:self-auto">
                    <Award className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Approved by {COMPANY_POLICY_METADATA.approvedBy}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-600 block uppercase tracking-wider text-[10px] font-semibold">Document Version</span>
                    <span className="font-semibold text-slate-800 text-sm">Version {COMPANY_POLICY_METADATA.version}</span>
                  </div>
                  <div>
                    <span className="text-slate-600 block uppercase tracking-wider text-[10px] font-semibold">Effective Date</span>
                    <span className="font-semibold text-slate-800 text-sm">{COMPANY_POLICY_METADATA.effectiveDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-600 block uppercase tracking-wider text-[10px] font-semibold">Policy Owner</span>
                    <span className="font-semibold text-slate-800 text-sm">{COMPANY_POLICY_METADATA.policyOwner}</span>
                  </div>
                </div>
              </div>

              {/* Search & Category Filter Toolbar */}
              <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  <div className="relative w-full md:w-96">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search policy name, purpose, DOs or DON'Ts..."
                      className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-brand-violet transition-colors"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-xs text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    <button
                      type="button"
                      onClick={expandAll}
                      className="text-xs font-medium text-slate-600 hover:text-brand-violet px-3.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-0 rounded border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      Expand All
                    </button>
                    <button
                      type="button"
                      onClick={collapseAll}
                      className="text-xs font-medium text-slate-600 hover:text-brand-violet px-3.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-0 rounded border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {/* Categories */}
                <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1 text-xs text-slate-700 font-medium mr-1">
                    <Filter className="w-3 h-3" aria-hidden="true" />
                    <span>Filter:</span>
                  </div>
                  {categories.map((cat) => {
                    const count = cat === 'All' ? COMPANY_POLICIES.length : COMPANY_POLICIES.filter((p) => p.category === cat).length;
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`text-xs px-3 py-2 lg:py-1 min-h-[44px] lg:min-h-0 rounded-full font-medium transition-colors ${isSelected
                          ? 'bg-brand-violet text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Policies List */}
              <div className="space-y-4">
                {filteredPolicies.length === 0 ? (
                  <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
                    <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                    <p className="text-base font-semibold text-slate-800">No matching policies found</p>
                    <p className="text-xs text-slate-500 mt-1">Try refining your search keyword or clearing the category filter.</p>
                  </div>
                ) : (
                  filteredPolicies.map((policy) => {
                    const isExpanded = expandedPolicyIds.has(policy.id);
                    return (
                      <div
                        key={policy.id}
                        className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:border-slate-300"
                      >
                        {/* Header Bar */}
                        <button
                          type="button"
                          onClick={() => togglePolicy(policy.id)}
                          aria-expanded={isExpanded}
                          className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 hover:bg-slate-50/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet focus-visible:ring-inset"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-brand-violet">
                                #{policy.id}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                                {policy.category}
                              </span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">
                              {policy.title}
                            </h3>
                            <p className="text-xs text-slate-600 line-clamp-2 pt-0.5">
                              <strong className="text-slate-700">Purpose:</strong> {policy.purpose}
                            </p>
                          </div>
                          <div className="shrink-0 p-1.5 rounded-full text-slate-400 bg-slate-100">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            )}
                          </div>
                        </button>

                        {/* Collapsible Content */}
                        {isExpanded && (
                          <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-6">
                            {/* Procedures */}
                            <div className="space-y-2">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                Procedures & Standards
                              </h4>
                              <ul className="space-y-1.5 text-sm text-slate-700">
                                {policy.procedures.map((proc, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-brand-violet shrink-0 mt-2" aria-hidden="true" />
                                    <span>{proc}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* DOs and DON'Ts Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* DOs Card */}
                              <div className="bg-emerald-50/60 rounded-lg p-4 border border-emerald-200">
                                <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-2.5">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                                  <span>DOs (Required Behaviors)</span>
                                </div>
                                <ul className="space-y-2 text-xs text-emerald-950">
                                  {policy.dos.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <span className="text-emerald-600 font-bold leading-none mt-0.5">✓</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* DON'Ts Card */}
                              <div className="bg-rose-50/60 rounded-lg p-4 border border-rose-200">
                                <div className="flex items-center gap-1.5 text-rose-800 font-bold text-xs uppercase tracking-wider mb-2.5">
                                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                                  <span>DON'Ts (Prohibited Behaviors)</span>
                                </div>
                                <ul className="space-y-2 text-xs text-rose-950">
                                  {policy.donts.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <span className="text-rose-600 font-bold leading-none mt-0.5">✗</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Official Approval Footer Card */}
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div>
                  <p className="text-xs text-slate-500">Corporate Policy Document Governance</p>
                  <p className="text-base font-bold text-slate-900">
                    Approved by - {COMPANY_POLICY_METADATA.approvedBy}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {COMPANY_POLICY_METADATA.companyName} • Effective from {COMPANY_POLICY_METADATA.effectiveDate}
                  </p>
                </div>
                <div className="text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-violet" aria-hidden="true" />
                    <span>Version {COMPANY_POLICY_METADATA.version} Certified</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WEBSITE DATA PRIVACY NOTICE */}
          {activeTab === 'website-privacy' && (
            <div className="space-y-8">
              {/* Section 1: Introduction & Data Controller */}
              <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  1. Data Controller and Governance
                </h2>
                <p className="text-slate-700 leading-relaxed mb-4">
                  This Privacy Notice explains how <strong>ZIMO Groups</strong> (operating under <strong>Zimo Pvt. Ltd.</strong>) and its operating divisions (<strong>ZIMO Estate</strong> and <strong>ZIMO Networks</strong>) collect, use, store, and safeguard your personal information when you interact with our corporate portal, apply for employment or internships, or submit property and networking service enquiries.
                </p>
                <p className="text-slate-700 leading-relaxed">
                  <strong>Controller Details:</strong> ZIMO Groups corporate headquarters, 6/1 Muthaiya Nagar, Thattanchavadi, Panruti, Cuddalore, Tamil Nadu, India. For all privacy, data access, or erasure inquiries, reach out to our desk at{' '}
                  <a
                    href="mailto:zimogroups@gmail.com"
                    className="text-brand-violet hover:text-brand-violet-hover font-medium underline"
                  >
                    zimogroups@gmail.com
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
                      <strong>Purpose:</strong> To coordinate site inspections, verify ownership records, and communicate transaction details for properties all over Tamil Nadu.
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
                  <a href="mailto:zimogroups@gmail.com" className="text-brand-violet hover:text-brand-violet-hover font-medium underline">
                    zimogroups@gmail.com
                  </a>.
                </p>
              </div>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
};

export default Privacy;
