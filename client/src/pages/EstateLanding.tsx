import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, ArrowRight, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SectionHeading } from '../components/common/SectionHeading';
import { Button } from '../components/common/Button';
import { SEO } from '../components/common/SEO';
import { estateDivisionContent } from '../config/content';

export const EstateLanding: React.FC = () => {
  return (
    <div className="space-y-0">
      <SEO
        title="ZIMO Estate | Land Brokerage & Property Advisory in Tamil Nadu"
        description="Premier real estate advisory and brokerage service strictly restricted to Viluppuram, Panruti, and Cuddalore in Tamil Nadu, India."
        canonicalPath="/companies/estate"
      />
      {/* 1. Page Hero with single H1 */}
      <PageHero
        badge={estateDivisionContent.hero.badge}
        title={estateDivisionContent.hero.title}
        subtitle={estateDivisionContent.hero.subtitle}
        breadcrumb={estateDivisionContent.hero.breadcrumb}
        actions={
          <>
            <Link to="/estate/land-plots">
              <Button
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Available Land Plots
              </Button>
            </Link>
            <Link to={estateDivisionContent.ctas.browseProperties.href}>
              <Button
                variant="secondary"
                size="md"
              >
                {estateDivisionContent.ctas.browseProperties.label}
              </Button>
            </Link>
          </>
        }
      />

      {/* 2. Mandatory Service Locations (Strict 3-city Rule) */}
      <Section id="service-locations" spacing="md">
        <div className="space-y-8">
          <SectionHeading
            badge="Geographic Jurisdiction"
            title={estateDivisionContent.jurisdiction.heading}
            subtitle={estateDivisionContent.jurisdiction.description}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {estateDivisionContent.jurisdiction.locations.map((loc) => (
              <div
                key={loc.name}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-brand-violet-surface text-brand-violet flex items-center justify-center font-bold">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {loc.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-brand-charcoal-dark">
                  {loc.name}
                </h3>
                <div className="text-xs font-semibold text-brand-violet">
                  {loc.taluk}
                </div>
                <p className="text-xs text-brand-charcoal-muted leading-relaxed">
                  {loc.description}
                </p>
              </div>
            ))}
          </div>

          {/* Strict Boundary Alert */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-bold">Strict Boundary Enforcement:</span>
              <span className="ml-1 leading-relaxed">
                {estateDivisionContent.jurisdiction.boundaryRuleWarning}
              </span>
            </div>
          </div>
        </div>
      </Section>

      {/* 3. Confirmed Real Estate Services */}
      <Section id="estate-services" bg="white" spacing="md">
        <div className="space-y-8">
          <SectionHeading
            badge="Advisory Framework"
            title={estateDivisionContent.services.heading}
            subtitle={estateDivisionContent.services.subheading}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {estateDivisionContent.services.confirmedList.map((srv, idx) => (
              <div
                key={idx}
                className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center gap-2 text-brand-violet font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-brand-violet shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Confirmed Service
                  </span>
                </div>
                <h3 className="font-bold text-base text-brand-charcoal-dark">
                  {srv.title}
                </h3>
                <p className="text-xs sm:text-sm text-brand-charcoal-muted leading-relaxed">
                  {srv.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 4. Action Banners (Land Plots, Properties & Enquiry) */}
      <Section id="estate-ctas" bg="surface" spacing="md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Browse Available Land Plots Card */}
          <div className="bg-white rounded-2xl border-2 border-brand-violet-border p-6 sm:p-8 shadow-subtle space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-violet text-white flex items-center justify-center shadow-xs">
                <MapPin className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-brand-charcoal-dark">
                  Available Land Plots
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  New
                </span>
              </div>
              <p className="text-xs sm:text-sm text-brand-charcoal-muted leading-relaxed">
                Explore verified residential land opportunities with ZIMO Estate across Senthoor Garden, Sri Vijayashakthi Nagar, and Om Sakthi Nagar.
              </p>
            </div>
            <div className="pt-4">
              <Link to="/estate/land-plots">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Explore Land Plots
                </Button>
              </Link>
            </div>
          </div>

          {/* Browse Properties Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-violet-surface text-brand-violet flex items-center justify-center">
                <Building2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-brand-charcoal-dark">
                {estateDivisionContent.ctas.browseProperties.label}
              </h3>
              <p className="text-xs sm:text-sm text-brand-charcoal-muted leading-relaxed">
                {estateDivisionContent.ctas.browseProperties.description}
              </p>
            </div>
            <div className="pt-4">
              <Link to={estateDivisionContent.ctas.browseProperties.href}>
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Open Commercial Catalog
                </Button>
              </Link>
            </div>
          </div>

          {/* Submit Enquiry Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-violet-surface text-brand-violet flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-brand-charcoal-dark">
                {estateDivisionContent.ctas.enquire.label}
              </h3>
              <p className="text-xs sm:text-sm text-brand-charcoal-muted leading-relaxed">
                {estateDivisionContent.ctas.enquire.description}
              </p>
            </div>
            <div className="pt-4">
              <Link to={estateDivisionContent.ctas.enquire.href}>
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Contact Estate Desk
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default EstateLanding;
