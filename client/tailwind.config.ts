import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        obsidian: '#09090B',
        charcoal: '#121215',
        alabaster: '#FAF8F5',
        ivory: '#F3EFEA',
        champagne: {
          50: '#FCF8EC',
          100: '#F7EED0',
          200: '#EEDB9E',
          300: '#E2C36B',
          400: '#D4AF37',
          500: '#C5A059',
          600: '#A6813B',
          700: '#85642B',
          800: '#694F24',
          900: '#55401F',
        },
        rosequartz: {
          DEFAULT: '#E6C6BE',
          soft: '#F2DDD7',
          deep: '#B98C83',
        },
        surface: {
          DEFAULT: 'var(--bg-surface)',
          elevated: 'var(--bg-elevated)',
          glass: 'var(--bg-glass)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          muted: 'var(--text-muted)',
          subtle: 'var(--text-subtle)',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        'glass-light': '0 10px 30px rgba(18, 18, 21, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        gold: '0 0 40px -10px rgba(212, 175, 55, 0.45)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #E2C36B 0%, #D4AF37 50%, #B48A3E 100%)',
        'glass-sheen': 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 100%)',
      },
      keyframes: {
        'pulse-gold': {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'pulse-gold': 'pulse-gold 3s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
