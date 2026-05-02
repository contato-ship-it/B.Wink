import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
      },
      colors: {
        ink: {
          900: '#0b0d12',
          800: '#11151c',
          700: '#1a2030',
        },
        gold: {
          400: '#f5c84a',
          500: '#e0a82e',
        },
        blood: {
          500: '#c0392b',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
