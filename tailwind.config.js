/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Base
        background: '#FAFAF8',
        surface: '#FFFFFF',
        ink: '#111111',
        'ink-secondary': '#6F6F6A',
        border: '#E8E8E3',
        // Brand accent (warm coral-red)
        primary: {
          DEFAULT: '#E5484D',
          50: '#FEF3F3',
          100: '#FDE5E5',
          200: '#FBD0D0',
          300: '#F7AEAE',
          400: '#F17C7C',
          500: '#E5484D',
          600: '#D12D32',
          700: '#AF1F24',
          800: '#8F1B20',
          900: '#751B1F',
        },
        success: {
          DEFAULT: '#1A9E6F',
          50: '#E9F8F2',
          100: '#D2F0E2',
          500: '#1A9E6F',
          600: '#138259',
        },
        warning: {
          DEFAULT: '#E8A33C',
          50: '#FDF5E6',
        },
        error: {
          DEFAULT: '#DC2626',
          50: '#FEF2F2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
        '3xl': '28px',
      },
      boxShadow: {
        soft: '0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)',
        card: '0 2px 8px rgba(17,17,17,0.04), 0 1px 3px rgba(17,17,17,0.03)',
        float: '0 8px 30px rgba(17,17,17,0.08), 0 2px 8px rgba(17,17,17,0.04)',
        ring: '0 0 0 1px rgba(17,17,17,0.06)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-fast': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pop': {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)' },
        },
        'confetti-fall': {
          '0%': { transform: 'translateY(-10px) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out',
        'fade-in-fast': 'fade-in-fast 0.3s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'slide-up': 'slide-up 0.5s ease-out',
        'slide-in-right': 'slide-in-right 0.4s ease-out',
        'pop': 'pop 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
