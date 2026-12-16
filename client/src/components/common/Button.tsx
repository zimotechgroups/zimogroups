import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  // Variant styles strictly adhering to design tokens
  const variantStyles = {
    primary:
      'bg-brand-violet text-white hover:bg-brand-violet-hover border border-transparent shadow-subtle focus-visible:ring-brand-violet',
    secondary:
      'bg-white text-brand-charcoal hover:bg-slate-50 border border-slate-300 shadow-subtle focus-visible:ring-brand-violet',
    ghost:
      'bg-transparent text-brand-charcoal hover:bg-slate-100 border border-transparent focus-visible:ring-brand-violet',
  };

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[34px] rounded-md gap-1.5',
    md: 'text-sm px-4 py-2.5 lg:py-2 min-h-[44px] lg:min-h-[40px] rounded-lg gap-2',
    lg: 'text-base px-5 sm-wide:px-6 py-3 lg:py-2.5 min-h-[48px] lg:min-h-[44px] rounded-lg gap-2.5 font-semibold',
  };

  const widthStyle = fullWidth ? 'w-full' : 'w-auto';

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="shrink-0" aria-hidden="true">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="shrink-0" aria-hidden="true">{rightIcon}</span>}
        </>
      )}
    </button>
  );
};

export default Button;

