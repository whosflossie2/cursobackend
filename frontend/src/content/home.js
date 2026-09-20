// Copy y fotografías del Home, en un solo lugar (editable sin tocar componentes).
import { ENVIO_GRATIS_DESDE } from '../utils/envio';
import { formatPrice } from '../utils/format';

export const HERO = {
  image:
    'https://images.unsplash.com/photo-1721152241629-d1c9b74be37a?q=80&w=2400&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  alt: 'Finca de café en la selva, el origen de TERRA',
  eyebrow: 'Cafés de origen',
  titleLines: ['El origen,', 'sin atajos'],
  text: 'Granos seleccionados en finca, tostados en pequeños lotes.',
  cta: { label: 'Ver catálogo', to: '/catalogo' },
};

// Las tres ideas de marca (texto tal cual el sitio actual; el umbral de envío
// gratis sale de utils/envio.js para no desincronizarse del backend).
export const VALORES = [
  {
    title: 'Tueste reciente',
    text: 'Tostamos en pequeños lotes cada semana, nunca stock viejo.',
  },
  {
    title: 'Trazabilidad de origen',
    text: 'Sabés de qué finca y país viene cada café que tomás.',
  },
  {
    title: 'Envíos a todo el país',
    text: `Gratis en compras superiores a ${formatPrice(ENVIO_GRATIS_DESDE)}.`,
  },
];

export const FEATURES = [
  {
    image:
      'https://images.unsplash.com/photo-1662559100586-59d3ca30a7e8?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    imageAlt: 'Granos de café recién tostados',
    eyebrow: 'El tueste',
    title: 'Sabor limpio y equilibrado',
    text: 'Tuestes pensados para resaltar el carácter de cada origen, sin taparlo.',
    cta: { label: 'Descubrir el catálogo', to: '/catalogo' },
    tone: 'terracota',
    reverse: false,
  },
  {
    image: '/hero-coffee.jpg',
    imageAlt: 'Cafés de distintos orígenes seleccionados por TERRA',
    eyebrow: 'De la finca a tu taza',
    title: 'Cada café, con su origen a la vista',
    text: 'Seleccionamos en finca, tostamos en pequeños lotes y te lo enviamos fresco.',
    cta: { label: 'Conocer la suscripción', to: '/suscripciones' },
    tone: 'cafe',
    reverse: true,
  },
];