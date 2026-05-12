/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        surface: {
          0:  '#060912',
          1:  '#0B0F1A',
          2:  '#0F1629',
          3:  '#141C35',
          4:  '#1A2340',
        },
        indigo: {
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
        violet: {
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
        },
        emerald: {
          400: '#34D399',
          500: '#10B981',
        },
        amber: {
          400: '#FBBF24',
          500: '#F59E0B',
        },
        rose: {
          400: '#FB7185',
          500: '#F43F5E',
        },
      },
      backgroundImage: {
        'base': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(124,58,237,0.07) 0%, transparent 60%)',
        'card': 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
        'btn-primary': 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
        'btn-glow': 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
      },
      boxShadow: {
        'card':    '0 1px 3px rgba(0,0,0,0.4), 0 8px 32px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06)',
        'card-hover': '0 1px 3px rgba(0,0,0,0.4), 0 16px 48px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)',
        'glow-indigo': '0 0 0 1px rgba(99,102,241,0.3), 0 8px 32px rgba(99,102,241,0.2)',
        'glow-violet': '0 0 0 1px rgba(124,58,237,0.3), 0 8px 32px rgba(124,58,237,0.2)',
        'btn': '0 4px 16px rgba(79,70,229,0.4), 0 1px 3px rgba(0,0,0,0.3)',
        'btn-hover': '0 8px 28px rgba(79,70,229,0.55), 0 1px 3px rgba(0,0,0,0.3)',
        'input-focus': '0 0 0 2px rgba(99,102,241,0.25)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      animation: {
        'fade-up':      'fadeUp 0.45s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in':      'fadeIn 0.35s ease-out both',
        'scale-in':     'scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) both',
        'shimmer':      'shimmer 1.8s linear infinite',
        'pulse-dot':    'pulseDot 1.8s ease-in-out infinite',
        'bar-fill':     'barFill 0.9s cubic-bezier(0.16,1,0.3,1) both',
        'spin-slow':    'spin 2.5s linear infinite',
      },
      keyframes: {
        fadeUp:   { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeIn:   { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        scaleIn:  { '0%': { opacity: '0', transform: 'scale(0.96)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        shimmer:  { '0%': { backgroundPosition: '-100% 0' }, '100%': { backgroundPosition: '200% 0' } },
        pulseDot: { '0%, 100%': { opacity: '0.3', transform: 'scale(0.85)' }, '50%': { opacity: '1', transform: 'scale(1.1)' } },
        barFill:  { '0%': { width: '0%' }, '100%': { width: 'var(--bar-w)' } },
      },
    },
  },
  plugins: [],
}
