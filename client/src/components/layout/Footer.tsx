import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, ShieldAlert, ArrowUpRight, Clock } from 'lucide-react';
import { Logo } from '../common/Logo';
import { homeContent } from '../../config/content';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-charcoal-dark text-slate-300 border-t border-slate-800" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Corporate Footer</h2>

      {/* Territorial Jurisdiction Notice Bar */}
      <div className="bg-brand-violet/40 border-b border-brand-violet/50 py-3.5 px-4 sm-wide:px-6 lg:px-8 desktop:px-10">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5 md:gap-4 text-xs text-purple-200">
          <div className="flex items-center gap-2 text-center md:text-left">
            <MapPin className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
            <span>
              <strong>ZIMO Estate Service Mandate:</strong> Serving{' '}
              <span className="text-white font-semibold">All Over Tamil Nadu</span>, India.
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300 text-[11px] text-center md:text-right">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{homeContent.footer.disclaimer}</span>
          </div>
        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm-wide:px-6 lg:px-8 desktop:px-10 py-10 sm-wide:py-12 lg:py-16">
        <div className="grid grid-cols-1 sm-wide:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Logo & Overview */}
          <div className="sm-wide:col-span-2 space-y-4">
            <Logo size="md" showText />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed mt-4">
              ZIMO Groups is a corporate holding enterprise driving specialized operations in real estate brokerage and enterprise network connectivity across Tamil Nadu.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-1.5 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                <a href={`mailto:${homeContent.footer.contact.email}`} className="font-mono hover:text-white transition-colors">
                  {homeContent.footer.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                <a href={`tel:${homeContent.footer.contact.phone.replace(/[^0-9+]/g, '')}`} className="font-mono hover:text-white transition-colors">
                  {homeContent.footer.contact.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                <span>{homeContent.footer.contact.businessHours}</span>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              {homeContent.footer.navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-purple-400 rounded"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/careers/internships"
                  className="hover:text-white text-purple-300 transition-colors flex items-center gap-1"
                >
                  <span>Student Internships &amp; Courses</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/careers#student-resume-upload"
                  className="hover:text-white text-emerald-400 transition-colors flex items-center gap-1 text-xs"
                >
                  <span>Upload Student Resume</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/estate/land-plots"
                  className="hover:text-white transition-colors text-xs text-slate-400"
                >
                  <span>Available Land Plots</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Operating Divisions */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Business Divisions
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/companies/estate" className="hover:text-white transition-colors block">
                  <span className="font-medium text-slate-200">ZIMO Estate</span>
                  <span className="block text-xs text-slate-400">Viluppuram, Panruti &amp; Cuddalore (TN)</span>
                </Link>
              </li>
              <li>
                <Link to="/estate/properties" className="hover:text-white transition-colors text-xs text-purple-300 pl-2 border-l border-slate-700 block mt-1">
                  View Properties →
                </Link>
              </li>
              <li className="pt-2">
                <Link to="/companies/networks" className="hover:text-white transition-colors block">
                  <span className="font-medium text-slate-200">ZIMO Networks</span>
                  <span className="block text-xs text-slate-400">Software &amp; IoT Solutions</span>
                </Link>
              </li>
              <li>
                <Link to="/careers/internships" className="hover:text-white transition-colors text-xs text-purple-300 pl-2 border-l border-slate-700 block mt-1">
                  Student Technical Training →
                </Link>
              </li>
            </ul>
          </div>

          {/* Corporate Headquarters */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Headquarters
            </h3>
            <div className="text-xs text-slate-400 space-y-1 leading-relaxed">
              <p>{homeContent.footer.contact.addressLine1}</p>
              <p>{homeContent.footer.contact.addressLine2}</p>
              <p>{homeContent.footer.contact.cityState}</p>
              <div className="pt-3">
                <Link
                  to="/contact"
                  className="text-xs font-semibold text-purple-400 hover:text-purple-300 inline-flex items-center gap-1"
                >
                  <span>Send Official Inquiry</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimers */}
        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-2">
            <p>© {homeContent.footer.copyrightYear} {homeContent.footer.copyrightText}</p>
            <span aria-hidden="true">&middot;</span>
            <Link to="/privacy" className="hover:text-slate-300 transition-colors underline decoration-slate-700 underline-offset-2">
              Privacy Notice
            </Link>
            <span aria-hidden="true">&middot;</span>
            <Link
              to="/admin/estate"
              onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
              className="hover:text-slate-300 transition-colors underline decoration-slate-700 underline-offset-2"
            >
              Estate Admin Portal
            </Link>
            <span aria-hidden="true">&middot;</span>
            <Link
              to="/admin/networks"
              onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
              className="hover:text-slate-300 transition-colors underline decoration-slate-700 underline-offset-2"
            >
              Networks Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
