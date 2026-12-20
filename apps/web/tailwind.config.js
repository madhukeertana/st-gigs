/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: 'var(--st-red-50)',
          100: 'var(--st-red-100)',
          200: 'var(--st-red-200)',
          400: 'var(--st-red-400)',
          500: 'var(--st-red-500)',
          600: 'var(--st-red-600)',
          700: 'var(--st-red-700)',
          900: 'var(--st-red-900)',
        },
        money: {
          DEFAULT: 'var(--money-green)',
          bg: 'var(--money-green-bg)',
        },
        pending: {
          DEFAULT: 'var(--pending-amber)',
          bg: 'var(--pending-amber-bg)',
        },
        danger: {
          DEFAULT: 'var(--danger)',
          bg: 'var(--danger-bg)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-jakarta)', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.03)',
        'card-hover': '0 10px 28px -12px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15, 23, 42, 0.04)',
      },
      borderRadius: {
        card: '16px',
        control: '12px',
      },
    },
  },
  plugins: [],
};
