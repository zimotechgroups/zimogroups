import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import type { LandPlot } from '../../../../shared/types';
import { landApi } from '../../api/land';
import { Button } from '../common/Button';

export interface LandEnquiryModalProps {
  plot: LandPlot | null;
  isOpen: boolean;
  onClose: () => void;
}

export const LandEnquiryModal: React.FC<LandEnquiryModalProps> = ({ plot, isOpen, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [hpWebsite, setHpWebsite] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSuccessId(null);
      setErrorMessage(null);
      if (plot) {
        setMessage(`I am interested in scheduling a site visit or receiving deed documentation for Plot #${plot.plotNumber} in ${plot.layoutName}.`);
      }
    }
  }, [isOpen, plot]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !plot) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('Please provide your full legal name (at least 2 characters).');
      return;
    }

    const indianMobileRegex = /^(?:\+91|91)?[6-9]\d{9}$/;
    if (!indianMobileRegex.test(mobileNumber.trim())) {
      setErrorMessage('Please provide a valid 10-digit Indian mobile number.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (!consent) {
      setErrorMessage('You must review and consent to the privacy terms prior to submission.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await landApi.submitEnquiry({
        plotId: plot.id,
        fullName: fullName.trim(),
        mobileNumber: mobileNumber.trim(),
        email: email.trim(),
        interestedLayout: plot.layoutName,
        interestedPlotNumber: plot.plotNumber,
        message: message.trim(),
        consent,
        hp_website: hpWebsite || undefined,
      });

      if (!res.success) {
        setErrorMessage(res.error || 'Failed to submit enquiry. Please verify details and retry.');
        return;
      }

      setSuccessId(res.data?.enquiryId || 'LND-ENQ-RECORDED');
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error communicating with the estate desk.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-brand-charcoal-dark/70 backdrop-blur-xs flex items-start md:items-center justify-center p-3 sm-wide:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="land-enquiry-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full my-auto max-h-[calc(100dvh-1.5rem)] md:max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-brand-violet-surface p-5 sm-wide:p-6 border-b border-brand-violet-border flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-violet block">
              ZIMO Estate Direct Enquiry
            </span>
            <h2 id="land-enquiry-modal-title" className="text-lg sm-wide:text-xl font-bold text-brand-charcoal-dark mt-0.5 truncate">
              Enquire: {plot.layoutName}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Plot #{plot.plotNumber} &bull; {plot.totalAreaSqFt.toLocaleString('en-IN')} sq.ft &bull; {plot.district}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 md:w-9 md:h-9 shrink-0 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center"
            aria-label="Close enquiry modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm-wide:p-6 overflow-y-auto overscroll-contain flex-1">
          {successId ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-brand-charcoal-dark">
                  Enquiry Successfully Registered
                </h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Our regional field advisory desk in {plot.district} will review availability and contact you directly.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700">
                Reference ID: <strong className="text-brand-violet">{successId}</strong>
              </div>

              <div className="pt-2">
                <Button variant="secondary" size="sm" onClick={onClose} className="w-full justify-center">
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Honeypot Spam Trap */}
              <div style={{ display: 'none' }} aria-hidden="true">
                <input
                  type="text"
                  name="hp_website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={hpWebsite}
                  onChange={(e) => setHpWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm-wide:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label htmlFor="enq-full-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="enq-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. S. Murugan"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                  />
                </div>

                {/* Mobile Number */}
                <div>
                  <label htmlFor="enq-mobile" className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="enq-mobile"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="enq-email" className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="enq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. murugan@example.com"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="enq-message" className="block text-xs font-bold text-slate-700 mb-1">
                  Enquiry / Site Visit Request
                </label>
                <textarea
                  id="enq-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                />
              </div>

              {/* Privacy Consent */}
              <div className="flex items-start gap-2 pt-1">
                <input
                  id="enq-consent"
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-violet focus:ring-brand-violet"
                />
                <label htmlFor="enq-consent" className="text-[11px] text-slate-600 leading-tight">
                  I consent to ZIMO Estate collecting my contact details strictly for verified land due diligence and scheduling. We never share your data.{' '}
                  <span className="text-rose-500">*</span>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isSubmitting}
                  className="w-full justify-center"
                >
                  {isSubmitting ? 'Registering Enquiry...' : 'Submit Plot Enquiry'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LandEnquiryModal;
