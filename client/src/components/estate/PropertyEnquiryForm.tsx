import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Lock,
  Send,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import type { PropertyListing } from '../../../../shared/types';
import { Button } from '../common/Button';
import { submitPropertyEnquiry, INDIAN_MOBILE_REGEX } from '../../api/properties';

export interface PropertyEnquiryFormProps {
  property: PropertyListing;
}

export const PropertyEnquiryForm: React.FC<PropertyEnquiryFormProps> = ({
  property,
}) => {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedEnquiryId, setConfirmedEnquiryId] = useState<string | null>(null);

  // Field validation touched states
  const [mobileError, setMobileError] = useState<string | null>(null);

  // Validate mobile on blur/change
  const handleMobileChange = (val: string) => {
    setMobileNumber(val);
    const cleaned = val.replace(/[\s-]/g, '');
    if (cleaned.length > 0 && !INDIAN_MOBILE_REGEX.test(cleaned)) {
      setMobileError('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +919876543210)');
    } else {
      setMobileError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Basic Validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }

    const cleanedMobile = mobileNumber.replace(/[\s-]/g, '');
    if (!INDIAN_MOBILE_REGEX.test(cleanedMobile)) {
      setMobileError('Please enter a valid 10-digit Indian mobile number.');
      setErrorMessage('Please correct the mobile number format before submitting.');
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (!consent) {
      setErrorMessage('You must consent to being contacted before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await submitPropertyEnquiry({
        propertyId: property.id,
        fullName: fullName.trim(),
        mobileNumber: cleanedMobile,
        email: email.trim(),
        message: message.trim(),
        consent,
        hp_website: honeypot,
      });

      if (res.success && res.data?.enquiryId) {
        // Confirmation is shown ONLY after a successful save
        setConfirmedEnquiryId(res.data.enquiryId);
        setErrorMessage(null);
      } else {
        setErrorMessage(res.error || 'Unable to register your enquiry. Please verify your details and retry.');
      }
    } catch {
      setErrorMessage(
        'A network communication error occurred. Your enquiry could not be delivered. Please check your internet connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForAnother = () => {
    setConfirmedEnquiryId(null);
    setErrorMessage(null);
    setFullName('');
    setMobileNumber('');
    setEmail('');
    setMessage('');
    setConsent(false);
    setHoneypot('');
  };

  return (
    <div
      id="enquiry-section"
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-violet">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Official ZIMO Estate Desk</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-brand-charcoal-dark">
          Schedule Site Inspection & Title Enquiry
        </h2>
        <p className="text-xs sm:text-sm text-brand-charcoal-muted leading-relaxed">
          Submit your requirements directly to our on-ground property coordinator for {property.location}, Tamil Nadu.
        </p>
      </div>

      {/* Confirmation State (Shown ONLY after successful save) */}
      {confirmedEnquiryId ? (
        <div
          role="status"
          aria-live="polite"
          className="p-6 sm:p-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-emerald-900">
                Enquiry Successfully Registered
              </h3>
              <p className="text-xs text-emerald-800">
                Your request has been securely logged with the ZIMO Estate local desk.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white/80 border border-emerald-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Enquiry Reference:</span>
              <strong className="font-mono text-emerald-900 text-sm">
                {confirmedEnquiryId}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Property Reference:</span>
              <span className="font-semibold text-slate-800">{property.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Operating Jurisdiction:</span>
              <span className="font-semibold text-slate-800">{property.location}, Tamil Nadu</span>
            </div>
          </div>

          <p className="text-xs text-emerald-800 leading-relaxed">
            Our local coordinator will review your request, examine municipal land survey extracts, and contact you via your verified telephone number.
          </p>

          <div className="pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleResetForAnother}
            >
              Submit Another Inquiry
            </Button>
          </div>
        </div>
      ) : (
        /* Enquiry Submission Form */
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Retry Guidance / Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-2 animate-in fade-in"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <span className="font-bold block">Submission Error:</span>
                  <p className="leading-relaxed">{errorMessage}</p>
                </div>
              </div>
              <div className="pt-1 flex items-center gap-2">
                <span className="text-[11px] text-rose-700">
                  Please review the highlighted fields above and click below to retry.
                </span>
              </div>
            </div>
          )}

          {/* Prefilled Read-Only Property Reference */}
          <div className="space-y-1.5">
            <label
              htmlFor="property-reference"
              className="text-xs font-semibold text-brand-charcoal-dark flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Property Reference (Prefilled & Verified)</span>
            </label>
            <input
              id="property-reference"
              type="text"
              readOnly
              value={`${property.id} — ${property.title} (${property.location})`}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-xs font-medium text-slate-600 cursor-not-allowed select-none"
              aria-readonly="true"
            />
          </div>

          {/* Full Name & Mobile Number Grid */}
          <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="enquiry-full-name"
                className="text-xs font-semibold text-brand-charcoal-dark"
              >
                Full Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="enquiry-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors"
                aria-required="true"
              />
            </div>

            {/* Mobile Number (Indian format) */}
            <div className="space-y-1.5">
              <label
                htmlFor="enquiry-mobile"
                className="text-xs font-semibold text-brand-charcoal-dark"
              >
                Mobile Number (India) <span className="text-rose-600">*</span>
              </label>
              <input
                id="enquiry-mobile"
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => handleMobileChange(e.target.value)}
                placeholder="10-digit mobile (e.g. 9876543210)"
                className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-colors ${
                  mobileError
                    ? 'border-rose-300 bg-rose-50 text-rose-900 focus:ring-rose-400'
                    : 'border-slate-200 bg-slate-50 text-brand-charcoal-dark focus:bg-white focus:ring-brand-violet'
                }`}
                aria-required="true"
                aria-invalid={!!mobileError}
                aria-describedby={mobileError ? 'mobile-error-msg' : undefined}
              />
              {mobileError && (
                <p id="mobile-error-msg" className="text-[11px] text-rose-600 leading-tight">
                  {mobileError}
                </p>
              )}
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <label
              htmlFor="enquiry-email"
              className="text-xs font-semibold text-brand-charcoal-dark"
            >
              Email Address <span className="text-rose-600">*</span>
            </label>
            <input
              id="enquiry-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors"
              aria-required="true"
            />
          </div>

          {/* Optional Message with Max Length Counter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="enquiry-message"
                className="font-semibold text-brand-charcoal-dark"
              >
                Optional Message / Questions
              </label>
              <span
                className={`text-[11px] font-mono ${
                  message.length > 950 ? 'text-amber-700 font-bold' : 'text-slate-600 font-medium'
                }`}
              >
                {message.length} / 1000 characters
              </span>
            </div>
            <textarea
              id="enquiry-message"
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mention your preferred inspection dates, boundary verification queries, or financial terms..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-sm text-brand-charcoal-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet focus:border-transparent transition-colors"
            />
          </div>

          {/* Honeypot Spam Trap (Hidden from users and screen readers) */}
          <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
            <label htmlFor="hp_website">Leave this field blank</label>
            <input
              id="hp_website"
              type="text"
              name="hp_website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {/* Privacy Notice & Required Consent Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-brand-charcoal-light select-none">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 text-brand-violet focus:ring-brand-violet"
                aria-required="true"
              />
              <span className="leading-relaxed">
                I consent to ZIMO Estate collecting my contact details to follow up regarding this property enquiry in accordance with the corporate privacy policy. My data will not be shared with external third parties. <span className="text-rose-600">*</span>
              </span>
            </label>
          </div>

          {/* Submit Action Button */}
          <div className="pt-4 flex flex-col sm-wide:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <span className="text-[11px] text-slate-600 font-medium text-center sm-wide:text-left">
              Guaranteed zero spam • Official Tamil Nadu property desk only
            </span>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              rightIcon={
                isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )
              }
              className="w-full sm-wide:w-auto"
            >
              {isSubmitting ? 'Registering Enquiry...' : 'Submit Property Enquiry'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default PropertyEnquiryForm;
