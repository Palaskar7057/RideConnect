/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#12151A',
          50: '#F4F5F6',
          100: '#E4E6E9',
          200: '#C4C8CF',
          300: '#9DA3AD',
          400: '#6B7280',
          500: '#454B54',
          600: '#2E333B',
          700: '#20242B',
          800: '#171A1F',
          900: '#12151A',
          950: '#0B0D10',
        },
        paper: '#EEF0F3',
        signal: {
          DEFAULT: '#FFB100',
          50: '#FFF7E5',
          100: '#FFECC0',
          200: '#FFDD8A',
          300: '#FFCB4D',
          400: '#FFBC24',
          500: '#FFB100',
          600: '#D99400',
          700: '#A16E00',
          800: '#6B4A00',
        },
        route: {
          DEFAULT: '#0F8B8D',
          50: '#E3F5F5',
          100: '#BFE8E9',
          300: '#5FBEC0',
          500: '#0F8B8D',
          600: '#0C6E70',
          700: '#095355',
        },
        alert: '#FF5A5F',
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        'dash-line':
          'repeating-linear-gradient(90deg, currentColor 0 10px, transparent 10px 18px)',
        'grid-fade':
          'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,13,16,0.04), 0 8px 24px -8px rgba(11,13,16,0.12)',
        pop: '0 12px 32px -8px rgba(255,177,0,0.35)',
      },
      keyframes: {
        drive: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '200px 0' },
        },
        pulseDot: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.4)', opacity: '0.6' },
        },
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        drive: 'drive 2.4s linear infinite',
        pulseDot: 'pulseDot 1.6s ease-in-out infinite',
        riseIn: 'riseIn 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
