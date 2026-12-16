import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, Upload } from 'lucide-react';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';
import { homeContent } from '../../config/content';
import { StudentApplicationModal } from '../internships/StudentApplicationModal';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const location = useLocation();
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  // Close menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle body scroll locking and Escape key navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);

      // Focus first actionable element inside drawer
      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable && focusable.length > 0) {
        setTimeout(() => focusable[0].focus(), 50);
      }
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Focus trap for mobile menu
  const handleDrawerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !drawerRef.current) return;

    const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable || focusable.length === 0) return;

    const firstElement = focusable[0];
    const lastElement = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-brand-charcoal-dark border-b border-slate-800 transition-colors shadow-subtle">
      {/* Main Navigation Container */}
      <nav
        className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm-wide:px-6 lg:px-8 desktop:px-10 h-20 zimo-landscape-compact-nav flex items-center justify-between gap-2"
        aria-label="Primary Navigation"
      >
        {/* Logo (links to /) */}
        <Link
          to="/"
          aria-label="ZIMO Groups Corporate Portal Home"
          className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-lg p-0.5"
        >
          <Logo size="md" showText />
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-2">
          {homeContent.header.navLinks.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`px-2.5 xl:px-3.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                isActive(item.href)
                  ? 'text-white bg-white/10 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Desktop Header CTA */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsResumeModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-lg border border-purple-400/40 text-purple-200 hover:text-white hover:bg-white/10 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Resume</span>
          </button>
          <Link
            to="/contact"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 font-medium transition-colors text-xs px-3.5 py-2 min-h-[44px] lg:min-h-[34px] rounded-md bg-brand-violet text-white hover:bg-brand-violet-hover border border-transparent shadow-subtle whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purple-400"
          >
            <span>{homeContent.header.ctaButton}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden shrink-0">
          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-w-[44px] min-h-[44px] p-2 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer (Accessible with Focus Trap & Escape handler) */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onKeyDown={handleDrawerKeyDown}
          className="fixed inset-0 top-[80px] zimo-landscape-drawer-offset z-40 bg-black/70 backdrop-blur-sm lg:hidden animate-in fade-in duration-150"
        >
          <div className="bg-brand-charcoal-dark border-b border-slate-800 p-4 sm-wide:p-6 space-y-5 shadow-2xl max-h-[calc(100dvh-5rem)] zimo-landscape-drawer-offset overflow-y-auto overscroll-contain">
            <div className="flex flex-col space-y-1.5" role="menu">
              {homeContent.header.navLinks.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  role="menuitem"
                  className={`px-4 py-3 min-h-[44px] flex items-center rounded-lg text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                    isActive(item.href)
                      ? 'text-white bg-brand-violet font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsResumeModalOpen(true);
                }}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-purple-400 text-purple-200 hover:bg-purple-900/40 text-sm font-semibold transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Student Resume</span>
              </button>
              <Link to="/contact" className="block">
                <Button variant="primary" fullWidth size="md">
                  {homeContent.header.ctaButton}
                </Button>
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

export default Header;
