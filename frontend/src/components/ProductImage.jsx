import { sizedImage, srcSetFor } from '../utils/images';

function placeholderFor(name = '') {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='750'>
    <rect width='100%' height='100%' fill='%23ECE3D2'/>
    <text x='50%' y='52%' font-family='Archivo Variable, Archivo, sans-serif' font-weight='800' font-size='64' fill='%233F2A1D' fill-opacity='0.55' text-anchor='middle' dominant-baseline='middle'>${initials || '?'}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}

// widths/sizes (opcionales): pide la imagen al tamaño que se muestra (srcset).
// eager: para la imagen principal de la pantalla (hero), que no debe cargar lazy.
export default function ProductImage({ src, alt, className, widths, sizes, eager = false, ...rest }) {
  const fallback = placeholderFor(alt);
  const srcSet = widths ? srcSetFor(src, widths) : undefined;
  const mainSrc = widths && srcSet ? sizedImage(src, widths[Math.floor(widths.length / 2)]) : src;
  return (
    <img
      src={mainSrc || fallback}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt ?? 'Producto'}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.removeAttribute('srcset');
        e.currentTarget.src = fallback;
      }}
      {...rest}
    />
  );
}