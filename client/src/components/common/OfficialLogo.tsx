import React from 'react';
import type { LogoProps } from './Logo';
import { Logo } from './Logo';

export const OfficialLogo: React.FC<LogoProps> = (props) => {
  return <Logo {...props} />;
};

export default OfficialLogo;
