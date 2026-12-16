import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Radio,
  MapPin,
  ArrowRight,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { Container } from '../components/common/Container';
import { SectionHeading } from '../components/common/SectionHeading';
import { Button } from '../components/common/Button';
import { Logo } from '../components/common/Logo';
import { SEO } from '../components/common/SEO';
import { homeContent } from '../config/content';
import {
  buildOrganizationSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
  resolveSiteOrigin,
} from '../utils/seoSchemas';

export const Home: React.FC = () => {
  const origin = resolveSiteOrigin();
  const homeTitle =
    'ZIMO Groups | Real Estate in Viluppuram, Panruti & Cuddalore & Software Solutions';
  const homeDescription =
    'ZIMO Groups operates ZIMO Estate (verified plots and properties in Viluppuram, Panruti, and Cuddalore, Tamil Nadu) and ZIMO Networks (custom software, web, mobile, AI/ML, IoT, and internships).';

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      <SEO
        title={homeTitle}
        description={homeDescription}
        canonicalPath="/"
        schema={[
          buildOrganizationSchema(origin),
          buildWebSiteSchema(origin),
          buildWebPageSchema({
            origin,
            path: '/',
            name: homeTitle,
            description: homeDescription,
          }),
        ]}
      />
      {/* 1. HERO SECTION (Split Layout) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-violet-surface/70 via-white to-brand-grey-light pt-8 pb-12 sm-wide:pt-14 sm-wide:pb-20 lg:pt-20 lg:pb-24 border-b border-brand-grey-border">
        <Container size="xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm-wide:gap-10 lg:gap-8 items-center">
            {/* Left Column: Headline and Actions */}
            <div className="lg:col-span-7 space-y-5 sm-wide:space-y-6 text-left">
              {/* Territory Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-violet-border text-xs text-brand-violet font-semibold shadow-subtle max-w-full">
                <MapPin className="w-3.5 h-3.5 text-brand-violet shrink-0" aria-hidden="true" />
                <span className="truncate sm-wide:whitespace-normal">{homeContent.hero.territoryBadge}</span>
              </div>

              {/* Main Headline */}
              <h1 className="zimo-hero-title font-extrabold text-brand-charcoal-dark tracking-tight">
                {homeContent.hero.headline}
              </h1>

              {/* Operating note */}
              <p className="text-sm sm-wide:text-base lg:text-lg text-brand-charcoal-light max-w-xl leading-relaxed">
                {homeContent.hero.operatingNote}
              </p>

              {/* Split Actions */}
              <div className="flex flex-col sm-wide:flex-row items-stretch sm-wide:items-center gap-3.5 pt-2">
                <Link to={homeContent.hero.primaryCta.href} className="w-full sm-wide:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    leftIcon={<Briefcase className="w-4 h-4" />}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    {homeContent.hero.primaryCta.label}
                  </Button>
                </Link>

                <Link to={homeContent.hero.secondaryCta.href} className="w-full sm-wide:w-auto">
                  <Button variant="secondary" size="lg" fullWidth>
                    {homeContent.hero.secondaryCta.label}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column: Intro Card with Official Metallic Logo */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-brand-charcoal-dark text-white p-6 sm:p-8 border border-slate-700 shadow-elevated space-y-6">
                <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                  <Logo size="md" showText />
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-brand-violet text-white">
                    Official
                  </span>
                </div>

                <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed">
                  "{homeContent.hero.intro}"
                </p>

                <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-purple-300 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-purple-400" aria-hidden="true" />
                    <span>{homeContent.hero.corporateMandateTitle}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {homeContent.hero.corporateMandateDescription}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. COMPANIES INTRODUCTION SECTION */}
      <Container size="xl">
        <section aria-labelledby="companies-heading" className="space-y-8">
          <SectionHeading
            badge={homeContent.companies.sectionBadge}
            title={homeContent.companies.sectionTitle}
            subtitle={homeContent.companies.sectionSubtitle}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* ZIMO Estate Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card flex flex-col justify-between hover:border-brand-violet-border transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-brand-violet-surface text-brand-violet">
                    <Building2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {homeContent.companies.estate.badge}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-brand-charcoal-dark">
                  {homeContent.companies.estate.name}
                </h3>

                <p className="text-sm text-brand-charcoal-muted leading-relaxed">
                  {homeContent.companies.estate.description}
                </p>

                {/* Exclusive Territory Box */}
                <div className="p-4 rounded-xl bg-brand-violet-surface border border-brand-violet-border space-y-2">
                  <div className="text-xs font-bold text-brand-violet flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Territorial Service Coverage</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {homeContent.companies.estate.mandatoryJurisdiction.map((loc) => (
                      <span
                        key={loc}
                        className="text-xs bg-white px-2.5 py-1 rounded-md font-semibold text-brand-charcoal border border-slate-200"
                      >
                        {loc}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium">
                    Serving residential plots, DTCP layouts, commercial properties, and farmland in Viluppuram, Panruti, and Cuddalore, Tamil Nadu.
                  </p>
                </div>

                {/* Confirmed Services Overview */}
                <div className="p-3.5 rounded-lg bg-purple-50/50 border border-purple-200/70 text-xs text-slate-800">
                  <span className="font-semibold text-brand-violet block mb-0.5">Service Scope Status:</span>
                  <p className="text-[11px] leading-relaxed text-slate-700">
                    {homeContent.companies.estate.servicesOverview}
                  </p>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <Link to={homeContent.companies.estate.href}>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    {homeContent.companies.estate.ctaLabel}
                  </Button>
                </Link>
                <Link
                  to="/estate/properties"
                  className="text-xs font-medium text-slate-600 hover:text-brand-violet inline-flex items-center gap-1"
                >
                  <span>Browse Properties</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* ZIMO Networks Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card flex flex-col justify-between hover:border-brand-violet-border transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-800">
                    <Radio className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-brand-violet border border-purple-200">
                    {homeContent.companies.networks.badge}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-brand-charcoal-dark">
                  {homeContent.companies.networks.name}
                </h3>

                <p className="text-sm text-brand-charcoal-muted leading-relaxed">
                  {homeContent.companies.networks.description}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-700">
                    Core Solutions & Capabilities
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5">
                    {homeContent.companies.networks.coreOfferings.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-violet shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Confirmed Services Overview */}
                <div className="p-3.5 rounded-lg bg-purple-50/50 border border-purple-200/70 text-xs text-slate-800">
                  <span className="font-semibold text-brand-violet block mb-0.5">Service Scope Status:</span>
                  <p className="text-[11px] leading-relaxed text-slate-700">
                    {homeContent.companies.networks.servicesOverview}
                  </p>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <Link to={homeContent.companies.networks.href}>
                  <Button
                    variant="secondary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    {homeContent.companies.networks.ctaLabel}
                  </Button>
                </Link>
                <Link
                  to="/contact"
                  className="text-xs font-medium text-slate-600 hover:text-brand-violet inline-flex items-center gap-1"
                >
                  <span>Request Consultation</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Container>

      {/* 3. CAREERS PREVIEW (Generic Invitation, No Fake Openings) */}
      <Container size="xl">
        <section
          aria-labelledby="careers-heading"
          className="rounded-3xl bg-gradient-to-r from-brand-charcoal-dark via-brand-violet-dark to-brand-violet p-6 sm-wide:p-10 lg:p-14 desktop:p-16 text-white shadow-elevated relative overflow-hidden"
        >
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-white/10 text-purple-200 border border-white/15">
              {homeContent.careersPreview.sectionBadge}
            </span>

            <h2 id="careers-heading" className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              {homeContent.careersPreview.sectionTitle}
            </h2>

            <p className="text-sm sm:text-base text-purple-100 leading-relaxed">
              {homeContent.careersPreview.invitation}
            </p>

            <div className="p-3.5 rounded-lg bg-white/10 border border-white/15 text-xs text-purple-200 leading-relaxed max-w-2xl">
              {homeContent.careersPreview.note}
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <Link to={homeContent.careersPreview.href}>
                <Button
                  variant="secondary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {homeContent.careersPreview.ctaLabel}
                </Button>
              </Link>
              <Link to="/careers/internships">
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-white border-white/20 hover:bg-white/10"
                  leftIcon={<GraduationCap className="w-4 h-4" />}
                >
                  Student Internships &amp; Resume Upload
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
};

export default Home;
