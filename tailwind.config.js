/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        sunken: 'rgb(var(--surface-muted) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        body: 'rgb(var(--body) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        sage: 'rgb(var(--sage) / <alpha-value>)',
        khaki: 'rgb(var(--khaki) / <alpha-value>)',
        forest: 'rgb(var(--forest) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',
        sun: 'rgb(var(--sun) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(var(--shadow) / 0.04), 0 24px 48px -32px rgb(var(--shadow) / 0.28)',
        lift: '0 2px 4px rgb(var(--shadow) / 0.05), 0 32px 60px -36px rgb(var(--shadow) / 0.4)',
        pop: '0 12px 40px -12px rgb(var(--shadow) / 0.28)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.97) translateY(4px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        drift: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(4px)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'rain-fall': {
          '0%': { opacity: '0', transform: 'translateY(-5px)' },
          '25%': { opacity: '0.9' },
          '75%': { opacity: '0.9' },
          '100%': { opacity: '0', transform: 'translateY(9px)' },
        },
        'snow-fall': {
          '0%': { opacity: '0', transform: 'translateY(-3px)' },
          '30%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'translateY(10px)' },
        },
        'sun-pulse': {
          '0%, 100%': { opacity: '0.14', transform: 'scale(1)' },
          '50%': { opacity: '0.24', transform: 'scale(1.06)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'pop-in': 'pop-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 7s ease-in-out infinite',
        drift: 'drift 9s ease-in-out infinite',
        'spin-slow': 'spin-slow 80s linear infinite',
        shimmer: 'shimmer 1.8s infinite',
      },
    },
  },
  plugins: [],
}
