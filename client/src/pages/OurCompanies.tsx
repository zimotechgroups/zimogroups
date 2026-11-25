import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Radio, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SectionHeading } from '../components/common/SectionHeading';
import { Button } from '../components/common/Button';
import { SEO } from '../components/common/SEO';
import { companiesOverviewContent } from '../config/content';

export const OurCompanies: React.FC = () => {
  return (
    <div className="space-y-0">
      <SEO
        title="Our Operating Companies | ZIMO Estate & ZIMO Networks"
        description="Discover ZIMO Groups' specialized operational divisions: ZIMO Estate (regional real estate brokerage) and ZIMO Networks (enterprise IT infrastructure)."
        canonicalPath="/companies"
      />
      {/* 1. Page Hero with single H1 */}
      <PageHero
        badge={companiesOverviewContent.hero.badge}
        title={companiesOverviewContent.hero.title}
        subtitle={companiesOverviewContent.hero.subtitle}
        breadcrumb={companiesOverviewContent.hero.breadcrumb}
      />

      {/* 2. Overview Introduction */}
      <Section id="companies-overview-intro" spacing="sm">
        <div className="max-w-4xl space-y-3">
          <SectionHeading
            badge="Operating Architecture"
            title={companiesOverviewContent.intro.heading}
            subtitle={companiesOverviewContent.intro.description}
          />
        </div>
      </Section>

      {/* 3. Detailed Division Cards Grid */}
      <Section id="subsidiary-grid" spacing="md">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {companiesOverviewContent.companies.map((company) => (
            <div
              key={company.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card flex flex-col justify-between hover:border-brand-violet-border transition-colors"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="p-3.5 rounded-xl bg-brand-violet-surface text-brand-violet">
                    {company.id === 'zimo-estate' ? (
                      <Building2 className="w-7 h-7" aria-hidden="true" />
                    ) : (
                      <Radio className="w-7 h-7" aria-hidden="true" />
                    )}
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-violet-surface text-brand-violet border border-brand-violet-border">
                    {company.roleBadge}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-brand-charcoal-dark">
                    {company.name}
                  </h2>
                  <p className="text-sm text-brand-charcoal-muted mt-2 leading-relaxed">
                    {company.description}
                  </p>
                </div>

                {/* Specific Location callout for ZIMO Estate */}
                {company.jurisdiction && (
                  <div className="p-4 rounded-xl bg-brand-violet-surface border border-brand-violet-border space-y-2">
                    <div className="text-xs font-bold text-brand-violet flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Territorial Service Coverage</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {company.jurisdiction.map((loc) => (
                        <span
                          key={loc}
                          className="text-xs bg-white px-2.5 py-1 rounded-md font-semibold text-brand-charcoal border border-slate-200"
                        >
                          {loc}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-600 font-medium">
                      Serving residential, commercial, and land plots all over Tamil Nadu, India.
                    </p>
                  </div>
                )}

                {/* Core operational highlights */}
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Key Operating Highlights
                  </div>
                  <ul className="text-xs text-brand-charcoal-light space-y-2">
                    {company.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-brand-violet shrink-0 mt-0.5" aria-hidden="true" />
                        <span className="leading-relaxed">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <Link to={company.href}>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    {company.ctaText}
                  </Button>
                </Link>
                <span className="text-xs text-slate-400">
                  {company.state}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

export default OurCompanies;
