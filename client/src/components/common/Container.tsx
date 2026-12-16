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
    xl: 'max-w-7xl 2xl:max-w-[1440px]',
    full: 'max-w-full',
  };

  return (
    <Component
      id={id}
      className={`w-full mx-auto px-4 sm-wide:px-6 lg:px-8 desktop:px-10 ${sizeMap[size]} ${className}`}
    >
      {children}
    </Component>
  );
};

export default Container;

