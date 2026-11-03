import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Terminal,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Workflow,
  Layers,
  Server,
  Smartphone,
  Globe,
  Palette,
  Lightbulb,
  Radio,
  GraduationCap,
  Wrench,
  Headphones,
} from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SectionHeading } from '../components/common/SectionHeading';
import { Button } from '../components/common/Button';
import { ResponsiveImage } from '../components/common/ResponsiveImage';
import { ProjectEnquiryForm } from '../components/networks/ProjectEnquiryForm';
import { SEO } from '../components/common/SEO';
import { networksDivisionContent } from '../config/content';

export const NetworksLanding: React.FC = () => {
  const isDevMode = import.meta.env.DEV || true;

  // Map service IDs to icons for clean visual presentation
  const getServiceIcon = (id: string) => {
    switch (id) {
      case 'net-serv-web-dev':
        return <Globe className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-web-apps':
        return <Layers className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-mobile-apps':
        return <Smartphone className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-software':
        return <Code2 className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-ai-ml':
        return <Cpu className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-iot':
        return <Radio className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-embedded':
        return <Cpu className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-electronic-products':
        return <Wrench className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-prototyping':
        return <Palette className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-integration':
        return <Workflow className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-support':
        return <Headphones className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-internships':
        return <GraduationCap className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-cloud':
        return <Server className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-ui-ux':
        return <Palette className="w-5 h-5 text-brand-violet" />;
      case 'net-serv-it-consulting':
        return <Lightbulb className="w-5 h-5 text-brand-violet" />;
      default:
        return <Terminal className="w-5 h-5 text-brand-violet" />;
    }
  };

  const allServices = networksDivisionContent.services;
  const displayedServices = isDevMode ? allServices : allServices.filter((s) => s.confirmed);

  return (
    <div className="space-y-0">
      <SEO
        title="ZIMO Networks | Software, Hardware & IoT Solutions"
        description="A technology services and product-based company providing end-to-end software, hardware, IoT, embedded systems, and student technical training."
        canonicalPath="/companies/networks"
      />
      {/* 1. Page Hero with Single H1 */}
      <PageHero
        badge={networksDivisionContent.hero.badge}
        title={networksDivisionContent.hero.title}
        subtitle={networksDivisionContent.hero.subtitle}
        breadcrumb={networksDivisionContent.hero.breadcrumb}
        actions={
          <div className="flex flex-wrap gap-4">
            <a href="#project-enquiry">
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Initiate Project Scoping
              </Button>
            </a>
            <Link to="/careers">
              <Button variant="secondary" size="md">
                Explore Engineering Careers
              </Button>
            </Link>
          </div>
        }
      />

      {/* Corporate Capability Confirmation Banner */}
      <div id="networks-banner" className="bg-emerald-50 border-y border-emerald-200 px-4 py-3 text-xs text-emerald-900">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{networksDivisionContent.hero.disclaimer}</span>
        </div>
      </div>

      {/* 2. Company Introduction & Principles */}
      <Section id="networks-intro" spacing="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <SectionHeading
              badge="Division Overview"
              title={networksDivisionContent.intro.heading}
            />
            <p className="text-base text-gray-700 leading-relaxed">
              {networksDivisionContent.intro.body}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {networksDivisionContent.intro.principles.map((pr, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-violet shrink-0" />
                    <h3 className="text-sm font-bold text-gray-900">{pr.title}</h3>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{pr.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-gray-100">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1000&q=80"
                alt="Modern optical network infrastructure and clean enterprise technology systems"
                aspectRatio="video"
                className="w-full h-full object-cover"
              />
              <div className="p-3 bg-white border-t border-gray-100 text-[11px] text-gray-500 italic">
                Representative technology infrastructure &middot; Not depicting private proprietary client assets.
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Confirmed Active Infrastructure Services */}
      <Section id="confirmed-services" bg="white" spacing="md">
        <div className="space-y-6">
          <SectionHeading
            badge="Established Infrastructure"
            title="Confirmed Network Infrastructure Services"
            subtitle="Fully scoped, verified, and operational networking services delivered by ZIMO Networks."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {networksDivisionContent.confirmedInfrastructureServices.map((srv) => (
              <div
                key={srv.id}
                className="bg-gray-50 rounded-xl border border-gray-200 p-6 space-y-3 hover:border-brand-violet transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-brand-violet font-mono">
                    {srv.category}
                  </span>
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active Offering
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900">{srv.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{srv.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 3. Confirmed Service & Product Capabilities */}
      <Section id="service-categories" bg="surface" spacing="lg">
        <div className="space-y-10">
          <div className="max-w-3xl space-y-4">
            <SectionHeading
              badge="Engineering Capabilities"
              title="End-to-End Technology Services & Products"
              subtitle="Corporate capabilities confirmed by company leadership spanning custom software, web & mobile applications, AI/ML, IoT systems, embedded automation, electronic product development, and practical student internships."
            />
          </div>

          {/* Service Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedServices.map((srv) => (
              <div
                key={srv.id}
                className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 flex flex-col justify-between hover:border-brand-violet hover:shadow-xs transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center shadow-2xs">
                      {getServiceIcon(srv.id)}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-brand-violet border border-purple-200">
                      {srv.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-gray-900">{srv.title}</h3>
                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{srv.summary}</p>
                  </div>

                  {srv.deliverables && srv.deliverables.length > 0 && (
                    <div className="pt-3 border-t border-gray-200 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                        Technical Scope
                      </span>
                      <ul className="text-xs text-gray-600 space-y-1">
                        {srv.deliverables.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-brand-violet font-bold text-[11px]">&bull;</span>
                            <span className="leading-tight">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Status Badge */}
                <div className="pt-3 border-t border-gray-100">
                  {srv.confirmed ? (
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Confirmed Capability &middot; Active Service</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">Proposed &middot; Review Pending &middot; [PENDING OWNER REVIEW - NOT AN ESTABLISHED OFFERING]</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-xl border border-gray-200 text-xs text-gray-600">
            <p>
              <strong>Anti-Fabrication Notice:</strong> ZIMO Networks does not publish invented testimonials, client logos,
              or artificial case studies. All preliminary project feasibility is determined on direct requirements.
            </p>
            <Link to="/contact">
              <Button variant="ghost" size="sm" className="whitespace-nowrap">
                Contact Secretariat &rarr;
              </Button>
            </Link>
          </div>
        </div>
      </Section>

      {/* 4. Structured Development Process */}
      <Section id="development-process" bg="surface" spacing="lg">
        <div className="space-y-10">
          <SectionHeading
            badge="Engineering Methodology"
            title={networksDivisionContent.developmentProcess.heading}
            subtitle={networksDivisionContent.developmentProcess.subtitle}
          />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {networksDivisionContent.developmentProcess.steps.map((step) => (
              <div
                key={step.number}
                className="bg-white rounded-xl border border-gray-200 p-5 space-y-3 relative shadow-2xs hover:border-brand-violet transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-2xl font-heading font-extrabold text-brand-violet opacity-60">
                    {step.number}
                  </span>
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{step.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{step.summary}</p>
                </div>
                <div className="pt-2 border-t border-gray-100 flex items-center gap-1 text-[11px] font-semibold text-brand-violet">
                  <Workflow className="w-3.5 h-3.5" />
                  <span>Phase {step.number}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 5. Project Enquiry Form Section */}
      <Section id="project-enquiry" bg="white" spacing="lg">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <SectionHeading
              badge="Technical Scoping Desk"
              title={networksDivisionContent.projectEnquiry.heading}
              subtitle={networksDivisionContent.projectEnquiry.subtitle}
              align="center"
            />
            <p className="text-xs text-gray-500 max-w-xl mx-auto">
              {networksDivisionContent.projectEnquiry.disclaimer}
            </p>
          </div>

          <ProjectEnquiryForm serviceOptions={networksDivisionContent.services} />
        </div>
      </Section>

      {/* 6. Careers & Internships CTA */}
      <Section id="networks-careers" spacing="md">
        <div className="bg-primary text-white rounded-3xl p-8 sm:p-12 shadow-sm relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-primary-700 text-primary-200 border border-primary-600 inline-block">
              Talent &amp; Workforce Development
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight">
              {networksDivisionContent.careersCta.heading}
            </h2>
            <p className="text-sm sm:text-base text-primary-100 leading-relaxed">
              {networksDivisionContent.careersCta.description}
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link to={networksDivisionContent.careersCta.href}>
                <Button variant="primary" size="md" className="bg-white text-brand-violet hover:bg-gray-100 border-none font-bold">
                  {networksDivisionContent.careersCta.ctaLabel} &rarr;
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="ghost" size="md" className="text-white hover:bg-primary-700 border border-primary-600">
                  Contact General Office
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default NetworksLanding;
