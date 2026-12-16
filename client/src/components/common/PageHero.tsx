import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Container } from './Container';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeroProps {
  badge?: string;
  title: string;
  subtitle?: string;
  breadcrumb?: BreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
}

export const PageHero: React.FC<PageHeroProps> = ({
  badge,
  title,
  subtitle,
  breadcrumb,
  actions,
  className = '',
}) => {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-b from-brand-violet-surface/70 via-white to-brand-grey-light pt-7 pb-9 sm-wide:pt-12 sm-wide:pb-14 lg:pt-14 lg:pb-20 border-b border-brand-grey-border ${className}`}
    >
      <Container size="xl">
        <div className="max-w-4xl space-y-3.5 sm-wide:space-y-4">
          {/* Breadcrumb Navigation */}
          {breadcrumb && breadcrumb.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-2">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-brand-charcoal-muted">
                {breadcrumb.map((item, index) => {
                  const isLast = index === breadcrumb.length - 1;
                  return (
                    <li key={item.label} className="flex items-center space-x-2 min-w-0">
                      {index > 0 && (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      )}
                      {isLast || !item.href ? (
                        <span className="font-semibold text-brand-violet break-words" aria-current="page">
                          {item.label}
                        </span>
                      ) : (
                        <Link
                          to={item.href}
                          className="hover:text-brand-violet transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-violet rounded"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          {/* Badge */}
          {badge && (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-brand-violet-surface text-brand-violet border border-brand-violet-border max-w-full">
              <span className="truncate">{badge}</span>
            </div>
          )}

          {/* Single H1 per page */}
          <h1 className="zimo-hero-title font-extrabold text-brand-charcoal-dark tracking-tight">
            {title}
          </h1>

          {/* Subtitle */}
          {subtitle && (
            <p className="text-sm sm-wide:text-base lg:text-lg text-brand-charcoal-light leading-relaxed max-w-3xl">
              {subtitle}
            </p>
          )}

          {/* Optional actions */}
          {actions && <div className="pt-2 flex flex-col sm-wide:flex-row sm-wide:flex-wrap gap-3">{actions}</div>}
        </div>
      </Container>
    </div>
  );
};

export default PageHero;

