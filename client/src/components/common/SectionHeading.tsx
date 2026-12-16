import React from 'react';

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  badge?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  subtitle,
  badge,
  align = 'left',
  className = '',
}) => {
  const alignmentClass =
    align === 'center'
      ? 'text-center mx-auto items-center'
      : align === 'right'
      ? 'text-right ml-auto items-end'
      : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-3xl ${alignmentClass} ${className}`}>
      {badge && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase bg-brand-violet-surface text-brand-violet border border-brand-violet-border mb-2">
          {badge}
        </span>
      )}

      <h2 className="zimo-section-title font-extrabold text-brand-charcoal-dark tracking-tight">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-2 text-sm sm-wide:text-base text-brand-charcoal-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;

