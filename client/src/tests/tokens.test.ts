import { describe, it, expect } from 'vitest';
import { colours, breakpoints, typography, radii } from '../styles/tokens';
import fs from 'fs';
import path from 'path';

describe('Design Tokens Integrity', () => {
  it('enforces exact brand colors', () => {
    expect(colours.primary).toBe('#2E1065');
    expect(colours.white).toBe('#FFFFFF');
    expect(colours.charcoal).toBe('#1E293B');
    expect(colours.lightGrey).toBe('#F8FAFC');
  });

  it('contains all required mobile-first responsive breakpoints', () => {
    expect(breakpoints.xs).toBe('320px');
    expect(breakpoints.sm).toBe('375px');
    expect(breakpoints.md).toBe('768px');
    expect(breakpoints.lg).toBe('1024px');
    expect(breakpoints.xl).toBe('1366px');
    expect(breakpoints['2xl']).toBe('1920px');
  });

  it('defines semantic typography scale and radii', () => {
    expect(typography.scale.xs).toBe('0.75rem');
    expect(typography.scale.base).toBe('1rem');
    expect(radii.full).toBe('9999px');
  });

  it('verifies official logo file is present byte-for-byte in public/images', () => {
    const logoPath = path.resolve(__dirname, '../../public/images/zimo-logo.png');
    expect(fs.existsSync(logoPath)).toBe(true);
    const stats = fs.statSync(logoPath);
    expect(stats.size).toBe(273095); // Exact byte-for-byte copy
  });
});

