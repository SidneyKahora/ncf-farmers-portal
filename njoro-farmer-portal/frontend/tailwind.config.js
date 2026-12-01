/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      colors: {
        forest: {
          50: '#f0f7f2',
          100: '#dcebe1',
          200: '#bbd8c6',
          300: '#8fbda2',
          400: '#5f9c7a',
          500: '#3e8160',
          600: '#2c664b',
          700: '#24523d',
          800: '#1f4232',
          900: '#17352a',
          950: '#0b2118',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#f5b83a',
          500: '#e09f1f',
          600: '#c07f12',
          700: '#9a600f',
        },
        stone: {
          50: '#faf8f4',
          100: '#f3efe7',
          200: '#e7e1d4',
          300: '#d5ccb9',
        },
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(11, 33, 24, 0.18)',
        glow: '0 0 0 1px rgba(245,184,58,0.25), 0 12px 40px -8px rgba(245,184,58,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: 0, transform: 'scale(0.96) translateY(8px)' },
          '100%': { opacity: 1, transform: 'scale(1) translateY(0)' },
        },
        'ping-slow': {
          '75%, 100%': { transform: 'scale(2.4)', opacity: 0 },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'scale-in': 'scale-in 0.25s ease-out both',
        'ping-slow': 'ping-slow 2s cubic-bezier(0,0,0.2,1) infinite',
      },
    },
  },
  plugins: [],
};
