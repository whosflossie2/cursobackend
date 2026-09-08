/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FBF2E9',
        surface: '#FDF8F2',
        ink: '#3D4A3B',
        muted: '#8FA085',
        line: '#E9D9C8',
        primary: {
          DEFAULT: '#6E8566',
          dark: '#4F614A',
        },
        accent: {
          DEFAULT: '#F2B79C',
          soft: '#FBDFCB',
        },
        'warm-white': '#FFFBF6',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Work Sans', 'sans-serif'],
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        cartBump: {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)' },
          '30%': { transform: 'scale(1.3) rotate(-8deg)' },
          '55%': { transform: 'scale(0.95) rotate(4deg)' },
          '75%': { transform: 'scale(1.08) rotate(0deg)' },
        },
        popIn: {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '60%': { transform: 'scale(1.15)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        marquee: 'marquee 24s linear infinite',
        'cart-bump': 'cartBump 0.5s ease-out',
        'pop-in': 'popIn 0.3s ease-out',
      },
    },
  },
  plugins: [],
};