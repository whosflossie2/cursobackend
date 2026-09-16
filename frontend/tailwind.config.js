/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FFFFFF',
        surface: '#F4F4F2',
        ink: '#111110',
        muted: '#6B6B67',
        line: '#E4E4E1',
        primary: {
          DEFAULT: '#111110',
          dark: '#000000',
        },
        accent: {
          DEFAULT: '#111110',
          soft: '#EEEEEC',
        },
        'warm-white': '#FFFFFF',
      },
      fontFamily: {
        display: ['Archivo', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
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