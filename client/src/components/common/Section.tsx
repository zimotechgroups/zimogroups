import React from 'react';
import { Container } from './Container';

export interface SectionProps {
  children: React.ReactNode;
  id?: string;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  bg?: 'default' | 'surface' | 'white' | 'dark';
  spacing?: 'sm' | 'md' | 'lg' | 'none';
  containerSize?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

export const Section: React.FC<SectionProps> = ({
  children,
  id,
  ariaLabelledBy,
  ariaLabel,
  bg = 'default',
  spacing = 'md',
  containerSize = 'xl',
  className = '',
}) => {
  const bgMap = {
    default: 'bg-transparent',
    surface: 'bg-brand-violet-surface/40 border-y border-brand-violet-border/60',
    white: 'bg-white border-y border-slate-200',
    dark: 'bg-brand-charcoal-dark text-white border-y border-slate-800',
  };

  const spacingMap = {
    none: 'py-0',
    sm: 'py-8 sm:py-10',
    md: 'py-12 sm:py-16',
    lg: 'py-16 sm:py-24',
  };

  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      className={`${bgMap[bg]} ${spacingMap[spacing]} ${className}`}
    >
      <Container size={containerSize}>{children}</Container>
    </section>
  );
};

export default Section;

