/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
        body:    ['DM Sans', 'sans-serif'],
      },
      colors: {
        dark: {
          50:  '#f0f0f0',
          100: '#d0d0d0',
          200: '#a0a0a0',
          300: '#787878',
          400: '#585858',
          500: '#3a3a3a',
          600: '#2e2e2e',
          700: '#252525',
          800: '#1e1e1e',
          850: '#191919',
          900: '#141414',
          950: '#0e0e0e',
        },
        cyan: {
          glow: '#00e5ff',
          soft: '#26c6da',
          dim:  '#0097a7',
        },
        coral: {
          glow: '#ff5252',
          soft: '#ef5350',
          dim:  '#c62828',
        },
      },
      boxShadow: {
        'neumorphic':      '6px 6px 12px #0a0a0a, -6px -6px 12px #262626',
        'neumorphic-sm':   '3px 3px 7px #0a0a0a, -3px -3px 7px #262626',
        'neumorphic-inset':'inset 4px 4px 8px #0a0a0a, inset -4px -4px 8px #262626',
        'neumorphic-lg':   '10px 10px 20px #0a0a0a, -10px -10px 20px #282828',
        'glow-cyan':       '0 0 20px rgba(0,229,255,0.35), 0 0 40px rgba(0,229,255,0.15)',
        'glow-coral':      '0 0 20px rgba(255,82,82,0.35), 0 0 40px rgba(255,82,82,0.15)',
        'glow-cyan-sm':    '0 0 10px rgba(0,229,255,0.5)',
        'glow-coral-sm':   '0 0 10px rgba(255,82,82,0.5)',
      },
      animation: {
        'pulse-slow':    'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'glow-pulse':    'glow-pulse 2s ease-in-out infinite',
        'spin-slow':     'spin 4s linear infinite',
        'float':         'float 3s ease-in-out infinite',
        'slide-up':      'slide-up 0.4s ease-out',
        'fade-in':       'fade-in 0.5s ease-out',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 8px rgba(0,229,255,0.8))' },
          '50%':       { opacity: '0.7', filter: 'drop-shadow(0 0 20px rgba(0,229,255,1))' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-6px)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
