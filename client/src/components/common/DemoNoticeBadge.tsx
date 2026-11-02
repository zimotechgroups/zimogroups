import React from 'react';

interface DemoNoticeBadgeProps {
  label?: string;
  size?: 'sm' | 'md';
}

export const DemoNoticeBadge: React.FC<DemoNoticeBadgeProps> = ({
  label = 'DEMO SAMPLE',
  size = 'sm',
}) => {
  const sizeClasses = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded bg-amber-50 text-amber-800 border border-amber-300 tracking-wide uppercase ${sizeClasses}`}
      title="This record is demo data for UI layout demonstration and does not reflect actual operational data."
    >
      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
      {label}
    </span>
  );
};

