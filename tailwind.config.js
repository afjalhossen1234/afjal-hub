/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        hub: {
          dark: '#030712',
          card: '#0a0f1d',
          cardHover: '#0e162b',
          border: 'rgba(59, 130, 246, 0.2)',
          borderHover: 'rgba(6, 182, 212, 0.45)',
          cyan: '#00f5ff',
          neonBlue: '#3b82f6',
          purple: '#a855f7',
          pink: '#ec4899',
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 25px -3px rgba(0, 245, 255, 0.45)',
        'glow-blue': '0 0 25px -3px rgba(59, 130, 246, 0.5)',
        'glow-purple': '0 0 25px -3px rgba(168, 85, 247, 0.45)',
        'glow-card': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'float-reverse': 'floatReverse 7s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
        'spin-reverse-slow': 'spinReverse 25s linear infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(10px)' },
        },
        spinReverse: {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
}
