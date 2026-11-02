import React from 'react';

export interface ContainerProps {
  children: React.ReactNode;
  as?: 'div' | 'section' | 'article' | 'main';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
  id?: string;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  as: Component = 'div',
  size = 'xl',
  className = '',
  id,
}) => {
  const sizeMap = {
    sm: 'max-w-3xl',
    md: 'max-w-5xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-full',
  };

  return (
    <Component
      id={id}
      className={`w-full mx-auto px-4 sm:px-6 lg:px-8 ${sizeMap[size]} ${className}`}
    >
      {children}
    </Component>
  );
};

export default Container;

