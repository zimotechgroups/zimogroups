import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Clock, ShieldCheck, Share2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteContent';
import { ALLOWED_ESTATE_LOCATIONS } from '../../../shared/types';
import { SEO } from '../components/common/SEO';

export const Contact: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [divisionInterest, setDivisionInterest] = useState<'General' | 'ZIMO Estate' | 'ZIMO Networks' | 'Careers'>('General');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setFormError('Please complete all required fields (Name, Email, Subject, and Message).');
      return;
    }

    if (phone.trim() && !/^\+?[0-9]{10,14}$/.test(phone.replace(/[\s-]/g, ''))) {
      setFormError('Please enter a valid phone number (10 to 14 digits) or leave blank.');
      return;
    }

    if (!consent) {
      setFormError('You must acknowledge the Privacy Notice and grant consent to submit an inquiry.');
      return;
    }

    // Bot detection check
    if (honeypot.trim() !== '') {
      setFormError('Submission rejected by automated security filter.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject: subject.trim(),
          divisionInterest,
          message: message.trim(),
          consent,
          faxNumber: honeypot,
        }),
      });

      const data = await response.json().catch(() => null);

      if (response.status === 201 && data?.success) {
        setReferenceId(data.reference || data.data?.ticketId || 'ZIMO-CONT-REF');
        setSubmitted(true);
      } else if (response.status === 429) {
        setFormError('Too many inquiries received from this connection. Please wait a few minutes before retrying.');
      } else if (data?.issues && Array.isArray(data.issues)) {
        setFormError(data.issues.map((i: any) => i.message).join(' '));
      } else {
        setFormError(data?.error || 'Unable to register your inquiry. Please verify your details and retry.');
      }
    } catch {
      setFormError('A network or server communication error occurred. Please check your connection and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmitted(false);
    setReferenceId(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
    setConsent(false);
    setHoneypot('');
    setFormError(null);
  };

  return (
    <div className="py-12 sm:py-16 space-y-12">
      <SEO
        title="Contact Us | Corporate Secretariat & Division Desks"
        description="Submit official inquiries to ZIMO Groups corporate headquarters, ZIMO Estate regional brokerage, or ZIMO Networks technical consultation."
        canonicalPath="/contact"
      />
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-wider font-bold text-brand-violet">
            Corporate Communications
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-charcoal-dark tracking-tight mt-1">
            Contact ZIMO Groups
          </h1>
          <p className="text-base text-brand-charcoal-light mt-2 leading-relaxed">
            Reach out to our corporate secretariat, ZIMO Estate regional desk, or ZIMO Networks technical consultation team.
          </p>
        </div>
      </section>

      {/* Main Grid: Details + Contact Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Corporate Information Panel */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle space-y-6">
              <h2 className="text-lg font-bold text-brand-charcoal-dark border-b border-slate-100 pb-3">
                Official Directory
              </h2>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-brand-violet-surface text-brand-violet shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-brand-charcoal-dark block">Official Corporate Email</span>
                    <span className="text-slate-600 select-all font-mono text-[11px]">{SITE_CONFIG.contact.officialEmail}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-brand-violet-surface text-brand-violet shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-brand-charcoal-dark block">Official Desk Phone</span>
                    <span className="text-slate-600 select-all font-mono text-[11px]">{SITE_CONFIG.contact.officialPhone}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-brand-violet-surface text-brand-violet shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-brand-charcoal-dark block">Business Hours</span>
                    <span className="text-slate-600">{SITE_CONFIG.contact.businessHours}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-brand-violet-surface text-brand-violet shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-brand-charcoal-dark block">Headquarters Address</span>
                    <div className="text-slate-600 leading-relaxed text-[11px] mt-0.5">
                      <p>{SITE_CONFIG.contact.headquartersAddress.line1}</p>
                      <p>{SITE_CONFIG.contact.headquartersAddress.line2}</p>
                      <p>{SITE_CONFIG.contact.headquartersAddress.city}, {SITE_CONFIG.contact.headquartersAddress.state}</p>
                      <p>{SITE_CONFIG.contact.headquartersAddress.country} - {SITE_CONFIG.contact.headquartersAddress.postalCode}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Official Social & Digital Presence (Owner Confirmation Placeholders) */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Share2 className="w-4 h-4 text-brand-violet" />
                <h2 className="text-sm font-bold text-brand-charcoal-dark">
                  Official Channels & Social Links
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-700 block">LinkedIn Corporate Presence</span>
                  <span className="text-slate-500 font-mono text-[11px] block mt-0.5">
                    [OWNER TO CONFIRM: Official Corporate LinkedIn Profile]
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 block">X / Corporate Announcements</span>
                  <span className="text-slate-500 font-mono text-[11px] block mt-0.5">
                    [OWNER TO CONFIRM: Official Corporate X / Twitter Profile]
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 block">Media & Public Relations</span>
                  <span className="text-slate-500 font-mono text-[11px] block mt-0.5">
                    [OWNER TO CONFIRM: Official Corporate Media Desk]
                  </span>
                </div>
              </div>
            </div>

            {/* Geographic Advisory Box */}
            <div className="bg-brand-violet-surface/70 rounded-xl border border-brand-violet-border p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-brand-violet">
                <MapPin className="w-4 h-4" />
                <span>ZIMO Estate Service Territory</span>
              </div>
              <p className="text-xs text-brand-charcoal-muted leading-relaxed">
                Please note that property submissions or acquisition requests are exclusively accepted for:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ALLOWED_ESTATE_LOCATIONS.map((loc) => (
                  <span key={loc} className="text-xs bg-white px-2 py-0.5 rounded font-semibold text-brand-charcoal border border-purple-200">
                    {loc}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Message Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card">
              {submitted ? (
                <div className="text-center py-10 space-y-5">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-extrabold text-brand-charcoal-dark">
                      Inquiry Successfully Registered
                    </h2>
                    <p className="text-xs text-brand-charcoal-muted max-w-md mx-auto">
                      Your inquiry has been safely stored in our corporate records and routed to the relevant division desk.
                    </p>
                  </div>

                  {/* Reference ID Callout Box */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-md mx-auto space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Inquiry Reference Identifier
                    </span>
                    <span className="text-lg font-mono font-bold text-brand-violet select-all block">
                      {referenceId}
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Please retain this reference code for future communications with our office.
                    </p>
                  </div>

                  {/* Summary of Submission */}
                  <div className="text-xs text-left bg-brand-violet-surface/50 border border-brand-violet-border rounded-lg p-4 max-w-md mx-auto space-y-1.5">
                    <div><span className="font-semibold text-slate-700">Contact Name:</span> {fullName}</div>
                    <div><span className="font-semibold text-slate-700">Corporate Division:</span> {divisionInterest}</div>
                    <div><span className="font-semibold text-slate-700">Subject:</span> {subject}</div>
                  </div>

                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Our secretariat desk reviews inquiries during business hours and will respond within one business day.
                  </p>

                  <div className="pt-2">
                    <button
                      onClick={handleResetForm}
                      className="px-6 py-2.5 rounded-lg bg-brand-violet text-white text-xs font-semibold hover:bg-brand-violet-hover transition-colors shadow-sm"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-lg font-bold text-brand-charcoal-dark">
                      Send an Official Inquiry
                    </h2>
                    <p className="text-xs text-brand-charcoal-muted">
                      All inquiries are securely logged and routed to the corresponding corporate division within one business day.
                    </p>
                  </div>

                  {formError && (
                    <div className="p-3.5 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Honeypot Spam Prevention Field (Hidden from authentic human users) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-fax">Do not fill this field</label>
                    <input
                      id="contact-fax"
                      type="text"
                      name="faxNumber"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        placeholder="e.g. Shanmugam V"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-brand-violet focus:ring-brand-violet"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        placeholder="you@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-brand-violet focus:ring-brand-violet"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        placeholder="e.g. 9840123456"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-brand-violet focus:ring-brand-violet"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-division" className="block text-xs font-semibold text-slate-700 mb-1">
                        Division of Interest *
                      </label>
                      <select
                        id="contact-division"
                        value={divisionInterest}
                        onChange={(e) => setDivisionInterest(e.target.value as 'General' | 'ZIMO Estate' | 'ZIMO Networks' | 'Careers')}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-brand-violet focus:ring-brand-violet bg-white"
                      >
                        <option value="General">Corporate Secretariat / General</option>
                        <option value="ZIMO Estate">ZIMO Estate (Viluppuram, Panruti, Cuddalore)</option>
                        <option value="ZIMO Networks">ZIMO Networks (Enterprise Connectivity)</option>
                        <option value="Careers">Careers & Human Resources</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      placeholder="e.g. Commercial land acquisition inquiry in Panruti"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-brand-violet focus:ring-brand-violet"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1">
                      Message / Requirement Description *
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      placeholder="Please provide details of your inquiry..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-brand-violet focus:ring-brand-violet"
                    />
                  </div>

                  {/* Mandatory Privacy Notice and Consent Checkbox */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <div className="flex items-start gap-2.5">
                      <input
                        id="contact-consent"
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-violet focus:ring-brand-violet cursor-pointer"
                      />
                      <label htmlFor="contact-consent" className="text-xs text-slate-700 leading-relaxed cursor-pointer select-none">
                        I acknowledge the{' '}
                        <Link to="/privacy" className="text-brand-violet font-semibold underline hover:text-brand-violet-hover">
                          ZIMO Groups Privacy Notice
                        </Link>{' '}
                        and hereby consent to the processing of my contact information solely to respond to this inquiry. *
                      </label>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pl-6.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-violet shrink-0" />
                      <span>Data minimization active: contact details are never shared with unauthorized third parties.</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-violet text-white text-xs font-semibold hover:bg-brand-violet-hover disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Registering Inquiry...' : 'Submit Official Inquiry'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
