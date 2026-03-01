/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#04070f',
          900: '#070d1a',
          800: '#0c1428',
          700: '#111d38',
          600: '#162644',
          500: '#1d3256',
        },
        wire: {
          DEFAULT: '#1a2d48',
          dim: '#0f1e32',
          bright: '#243d60',
        },
        amber: {
          glow: '#f59e0b',
          dim: '#92600a',
        },
        signal: {
          buy: '#10b981',
          sell: '#ef4444',
          wait: '#f59e0b',
          neutral: '#64748b',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Fira Code', 'monospace'],
        display: ['Syne', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      animation: {
        'ticker': 'ticker 60s linear infinite',
        'pulse-soft': 'pulse 3s ease-in-out infinite',
        'sweep': 'sweep 2.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
      },
      keyframes: {
        ticker: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        sweep: { '0%,100%': { opacity: 0.3 }, '50%': { opacity: 1 } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
      boxShadow: {
        'glow-green': '0 0 20px rgba(16,185,129,0.25)',
        'glow-red': '0 0 20px rgba(239,68,68,0.25)',
        'glow-amber': '0 0 20px rgba(245,158,11,0.2)',
        'card': '0 1px 3px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.03)',
      },
    },
  },
  plugins: [],
};
