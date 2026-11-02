import React from 'react';
import { Loader2 } from 'lucide-react';

export interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading ZIMO Groups portal...',
  size = 'md',
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-5 h-5 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center p-8 gap-3 text-brand-charcoal-muted ${className}`}
    >
      <Loader2 className={`${sizeMap[size].split(' ')[0]} ${sizeMap[size].split(' ')[1]} animate-spin text-brand-violet`} />
      <span className={`font-medium ${sizeMap[size].split(' ')[2]}`}>
        {message}
      </span>
      <span className="sr-only">Please wait, content is loading.</span>
    </div>
  );
};

export default LoadingState;

