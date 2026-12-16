import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Building2, Radio, Upload } from 'lucide-react';
import { OfficialLogo } from '../common/OfficialLogo';
import { StudentApplicationModal } from '../internships/StudentApplicationModal';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [companiesDropdownOpen, setCompaniesDropdownOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const location = useLocation();

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setCompaniesDropdownOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-brand-grey-border transition-all">
      {/* Main navigation container */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between" aria-label="Main Navigation">
        {/* Logo */}
        <Link to="/" className="flex items-center focus-visible:rounded" aria-label="ZIMO Groups Home">
          <OfficialLogo size="md" showSubtitle />
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center space-x-1 xl:space-x-2">
          <Link
            to="/"
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive('/')
                ? 'text-brand-violet bg-brand-violet-surface font-semibold'
                : 'text-brand-charcoal hover:text-brand-violet hover:bg-slate-50'
            }`}
          >
            Home
          </Link>

          <Link
            to="/about"
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive('/about')
                ? 'text-brand-violet bg-brand-violet-surface font-semibold'
                : 'text-brand-charcoal hover:text-brand-violet hover:bg-slate-50'
            }`}
          >
            About Us
          </Link>

          {/* Companies Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCompaniesDropdownOpen(!companiesDropdownOpen)}
              onMouseEnter={() => setCompaniesDropdownOpen(true)}
              className={`px-3 py-2 rounded-md text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${
                isActive('/companies') || isActive('/estate') || isActive('/networks')
                  ? 'text-brand-violet bg-brand-violet-surface font-semibold'
                  : 'text-brand-charcoal hover:text-brand-violet hover:bg-slate-50'
              }`}
              aria-expanded={companiesDropdownOpen}
            >
              <span>Our Companies</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${companiesDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {companiesDropdownOpen && (
              <div
                onMouseLeave={() => setCompaniesDropdownOpen(false)}
                className="absolute left-0 mt-1 w-72 rounded-lg bg-white shadow-elevated border border-slate-200 py-2 focus:outline-none z-50 animate-in fade-in slide-in-from-top-1 duration-150"
              >
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Business Divisions
                </div>
                <Link
                  to="/companies/estate"
                  className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group"
                >
                  <div className="p-2 rounded-md bg-brand-violet-surface text-brand-violet group-hover:bg-brand-violet group-hover:text-white transition-colors">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-brand-charcoal-dark group-hover:text-brand-violet">
                      ZIMO Estate
                    </div>
                    <div className="text-xs text-brand-charcoal-muted line-clamp-2">
                      Viluppuram, Panruti &amp; Cuddalore property solutions.
                    </div>
                  </div>
                </Link>

                <Link
                  to="/companies/networks"
                  className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group"
                >
                  <div className="p-2 rounded-md bg-slate-100 text-slate-700 group-hover:bg-brand-violet group-hover:text-white transition-colors">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-brand-charcoal-dark group-hover:text-brand-violet">
                      ZIMO Networks
                    </div>
                    <div className="text-xs text-brand-charcoal-muted line-clamp-2">
                      Enterprise infrastructure & connectivity systems.
                    </div>
                  </div>
                </Link>

                <div className="mt-1 pt-1 border-t border-slate-100 px-3">
                  <Link
                    to="/companies"
                    className="block text-center text-xs font-semibold text-brand-violet hover:underline py-1"
                  >
                    View All Companies Overview →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/estate/properties"
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive('/properties')
                ? 'text-brand-violet bg-brand-violet-surface font-semibold'
                : 'text-brand-charcoal hover:text-brand-violet hover:bg-slate-50'
            }`}
          >
            Properties
          </Link>

          <Link
            to="/careers/internships"
            className={`px-3 py-2 rounded-md text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${
              isActive('/careers/internships')
                ? 'text-brand-violet bg-brand-violet-surface font-semibold'
                : 'text-brand-charcoal hover:text-brand-violet hover:bg-slate-50'
            }`}
          >
            <span>Internships &amp; Courses</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-brand-violet">
              Open
            </span>
          </Link>
          <Link
            to="/careers"
            className={`px-3 py-2 rounded-md text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${
              isActive('/careers') && !isActive('/careers/internships')
                ? 'text-brand-violet bg-brand-violet-surface font-semibold'
                : 'text-brand-charcoal hover:text-brand-violet hover:bg-slate-50'
            }`}
          >
            <span>Careers</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500">
              No Openings
            </span>
          </Link>
        </div>

        {/* Action button */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsResumeModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-brand-violet-border text-xs font-semibold rounded-md text-brand-violet bg-white hover:bg-brand-violet-surface transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Resume</span>
          </button>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-4 py-2 border border-brand-violet text-sm font-medium rounded-md shadow-subtle text-white bg-brand-violet hover:bg-brand-violet-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-violet transition-colors"
          >
            Enquire Now
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-md text-brand-charcoal hover:text-brand-violet hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-violet"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer / Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-black/40 backdrop-blur-sm lg:hidden animate-in fade-in duration-200">
          <div className="bg-white border-b border-slate-200 p-4 sm:p-5 space-y-4 shadow-xl max-h-[calc(100dvh-5rem)] overflow-y-auto">
            <div className="flex flex-col space-y-1">
              <Link
                to="/"
                className={`px-3 py-2.5 rounded-md text-base font-medium ${
                  isActive('/') ? 'text-brand-violet bg-brand-violet-surface font-semibold' : 'text-brand-charcoal hover:bg-slate-50'
                }`}
              >
                Home
              </Link>
              <Link
                to="/about"
                className={`px-3 py-2.5 rounded-md text-base font-medium ${
                  isActive('/about') ? 'text-brand-violet bg-brand-violet-surface font-semibold' : 'text-brand-charcoal hover:bg-slate-50'
                }`}
              >
                About Us
              </Link>
              <div className="pt-2 pb-1 border-t border-slate-100">
                <div className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Our Companies
                </div>
                <Link
                  to="/companies/estate"
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-brand-charcoal hover:bg-slate-50"
                >
                  <Building2 className="w-4 h-4 text-brand-violet" />
                  <div>
                    <span className="font-semibold block">ZIMO Estate</span>
                    <span className="text-xs text-slate-500">Viluppuram, Panruti &amp; Cuddalore</span>
                  </div>
                </Link>
                <Link
                  to="/companies/networks"
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-brand-charcoal hover:bg-slate-50"
                >
                  <Radio className="w-4 h-4 text-brand-violet" />
                  <div>
                    <span className="font-semibold block">ZIMO Networks</span>
                    <span className="text-xs text-slate-500">Infrastructure & Connectivity</span>
                  </div>
                </Link>
              </div>
              <Link
                to="/estate/properties"
                className={`px-3 py-2.5 rounded-md text-base font-medium ${
                  isActive('/properties') ? 'text-brand-violet bg-brand-violet-surface font-semibold' : 'text-brand-charcoal hover:bg-slate-50'
                }`}
              >
                Properties
              </Link>
              <Link
                to="/careers/internships"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-md text-base font-medium flex items-center justify-between ${
                  isActive('/careers/internships') ? 'text-brand-violet bg-brand-violet-surface font-semibold' : 'text-brand-charcoal hover:bg-slate-50'
                }`}
              >
                <span>Internships &amp; Courses</span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-brand-violet">
                  Open
                </span>
              </Link>
              <Link
                to="/careers"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-md text-base font-medium flex items-center justify-between ${
                  isActive('/careers') && !isActive('/careers/internships') ? 'text-brand-violet bg-brand-violet-surface font-semibold' : 'text-brand-charcoal hover:bg-slate-50'
                }`}
              >
                <span>Careers</span>
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">
                  No Openings
                </span>
              </Link>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsResumeModalOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-brand-violet text-sm font-medium rounded-md text-brand-violet bg-brand-violet-surface hover:bg-brand-violet hover:text-white transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Student Resume</span>
              </button>
              <Link
                to="/contact"
                className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-md text-white bg-brand-violet hover:bg-brand-violet-hover"
              >
                Enquire Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Student Resume Upload Modal */}
      <StudentApplicationModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        initialProgramType="paid_internship"
        initialTrack="Fullstack Development"
      />
    </header>
  );
};
