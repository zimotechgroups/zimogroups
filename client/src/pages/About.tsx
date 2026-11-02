import React from 'react';
import { Target, Award, ShieldCheck, HeartHandshake, AlertCircle, Users, BookOpen } from 'lucide-react';
import { PageHero } from '../components/common/PageHero';
import { Section } from '../components/common/Section';
import { SectionHeading } from '../components/common/SectionHeading';
import { SEO } from '../components/common/SEO';
import { aboutContent } from '../config/content';

export const About: React.FC = () => {
  return (
    <div className="space-y-0">
      <SEO
        title="About Us | Corporate Governance & Regional Mandate"
        description="Learn about ZIMO Groups' core values, strategic focus, leadership, and regional operational mandate across Tamil Nadu."
        canonicalPath="/about"
      />
      {/* 1. Page Hero with single H1 */}
      <PageHero
        badge={aboutContent.hero.badge}
        title={aboutContent.hero.title}
        subtitle={aboutContent.hero.subtitle}
        breadcrumb={aboutContent.hero.breadcrumb}
      />

      {/* 2. Company Introduction */}
      <Section id="intro-section" spacing="md">
        <div className="max-w-4xl space-y-6">
          <SectionHeading
            badge="Corporate Foundation"
            title={aboutContent.intro.heading}
          />

          <div className="space-y-4 text-base text-brand-charcoal-light leading-relaxed">
            <p>{aboutContent.intro.body1}</p>
            <p>{aboutContent.intro.body2}</p>

            {/* Unconfirmed Legal Incorporation Notice */}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-bold block mb-0.5">Corporate Incorporation Record:</span>
                <span className="italic">{aboutContent.intro.legalNote}</span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* 3. Vision & Mission Statements */}
      <Section id="vision-mission-section" bg="surface" spacing="md">
        <div className="space-y-8">
          <SectionHeading
            badge="Strategic Direction"
            title="Vision & Mission"
            subtitle="The enduring compass directing our business ethics, local investment, and long-term client commitments."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vision Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
              <div className="w-10 h-10 rounded-xl bg-brand-violet-surface text-brand-violet flex items-center justify-center">
                <Target className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-brand-charcoal-dark">
                {aboutContent.visionMission.vision.label}
              </h2>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 italic">
                "{aboutContent.visionMission.vision.statement}"
              </div>
              <p className="text-xs text-brand-charcoal-muted">
                {aboutContent.visionMission.vision.note}
              </p>
            </div>

            {/* Mission Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
              <div className="w-10 h-10 rounded-xl bg-brand-violet-surface text-brand-violet flex items-center justify-center">
                <Award className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-brand-charcoal-dark">
                {aboutContent.visionMission.mission.label}
              </h2>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 italic">
                "{aboutContent.visionMission.mission.statement}"
              </div>
              <p className="text-xs text-brand-charcoal-muted">
                {aboutContent.visionMission.mission.note}
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* 4. Governing Values */}
      <Section id="values-section" spacing="md">
        <div className="space-y-8">
          <SectionHeading
            badge="Corporate Ethics"
            title={aboutContent.values.heading}
            subtitle={aboutContent.values.subheading}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aboutContent.values.items.map((val, idx) => (
              <div
                key={val.id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle space-y-3"
              >
                <div className="w-8 h-8 rounded-lg bg-brand-violet text-white flex items-center justify-center font-bold text-xs">
                  0{idx + 1}
                </div>
                <h3 className="font-bold text-lg text-brand-charcoal-dark">
                  {val.title}
                </h3>
                <p className="text-xs sm:text-sm text-brand-charcoal-muted leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 5. Work Culture & Talent Development */}
      <Section id="culture-section" bg="white" spacing="md">
        <div className="max-w-4xl space-y-8">
          <SectionHeading
            badge="People & Workplace"
            title={aboutContent.workCulture.heading}
            subtitle={aboutContent.workCulture.subheading}
          />

          <p className="text-base text-brand-charcoal-light leading-relaxed">
            {aboutContent.workCulture.body}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aboutContent.workCulture.principles.map((p, idx) => (
              <div key={idx} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-brand-violet font-semibold text-sm">
                  {idx === 0 && <ShieldCheck className="w-4 h-4" />}
                  {idx === 1 && <BookOpen className="w-4 h-4" />}
                  {idx === 2 && <HeartHandshake className="w-4 h-4" />}
                  <h3 className="font-semibold text-sm text-brand-charcoal-dark">{p.title}</h3>
                </div>
                <p className="text-xs text-brand-charcoal-muted leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <span className="font-semibold block mb-0.5">Workplace Policy Status:</span>
            <p className="italic text-[11px] leading-relaxed">
              {aboutContent.workCulture.benefitsNote}
            </p>
          </div>
        </div>
      </Section>

      {/* 6. Corporate Leadership (Marked [OWNER TO CONFIRM]) */}
      <Section id="leadership-section" spacing="md">
        <div className="max-w-4xl space-y-6">
          <SectionHeading
            badge="Executive Direction"
            title={aboutContent.leadership.heading}
            subtitle={aboutContent.leadership.subheading}
          />

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-brand-charcoal-dark font-semibold">
              <Users className="w-5 h-5 text-brand-violet" />
              <span>Executive Directory Status</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
              {aboutContent.leadership.placeholderNotice}
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default About;
