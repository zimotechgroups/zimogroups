/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'xs': '320px',
      'sm': '375px',
      'sm-wide': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1366px',
      'desktop': '1440px',
      '2xl': '1920px',
      '3xl': '2560px',
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2E1065', // Primary Deep Violet
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#4C1D95',
          800: '#3B0764',
          900: '#1E0845',
        },
        brand: {
          violet: {
            DEFAULT: '#2E1065', // Primary Deep Violet
            dark: '#1E0845',
            hover: '#3B0764',
            light: '#4C1D95',
            surface: '#F5F3FF',
            border: '#DDD6FE',
          },
          charcoal: {
            DEFAULT: '#1E293B', // Charcoal Grey
            dark: '#0F172A',
            light: '#334155',
            muted: '#475569',
          },
          grey: {
            light: '#F8FAFC',
            surface: '#F1F5F9',
            border: '#E2E8F0',
          },
          white: '#FFFFFF',
          metallic: {
            light: '#F3F4F6',
            silver: '#D8DEE9',
            border: '#CBD5E1',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
        'elevated': '0 10px 15px -3px rgba(46, 16, 101, 0.08), 0 4px 6px -2px rgba(46, 16, 101, 0.04)',
      }
    },
  },
  plugins: [],
}
