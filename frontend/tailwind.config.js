/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Base neutra (papel / tinta) — igual que antes, la deja intacta
        // para cualquier página que no se retocó visualmente todavía.
        bg: '#F6F1E7',
        surface: '#ECE3D2',
        ink: '#1B1712',
        muted: '#7A7062',
        line: '#E1D6C1',
        primary: {
          DEFAULT: '#1B1712',
          dark: '#000000',
        },
        // accent ahora ES la terracota: así cualquier clase existente
        // (text-accent, bg-accent, badges de oferta, estados de error)
        // hereda automáticamente el color protagonista del rediseño.
        accent: {
          DEFAULT: '#A8502C',
          soft: '#F0DCC9',
        },
        'warm-white': '#FFFFFF',
        // Paleta editorial nueva (café / tierra) para bloques de color
        // sólido y variaciones — pedida explícitamente en el brief.
        terracota: {
          DEFAULT: '#A8502C',
          dark: '#8A3F22',
        },
        cafe: {
          DEFAULT: '#3F2A1D',
          light: '#5C4130',
        },
        salvia: {
          DEFAULT: '#79806A',
          light: '#C9CDBA',
        },
        // Tonos nuevos del sistema editorial (solo storefront)
        crema: '#FBF8F1',
        arena: '#D9CBB2',
      },
      fontFamily: {
        display: ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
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