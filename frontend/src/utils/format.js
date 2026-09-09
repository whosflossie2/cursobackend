import { baseURL } from '../api/client';

// Las imágenes subidas desde el admin quedan guardadas como ruta relativa
// (ej: "/uploads/productos/123.jpg"). Acá las convertimos en URL absoluta
// apuntando al backend para poder mostrarlas con <img>.
export function toImageUrl(url) {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) return url;
  return `${baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatPrice(value) {
  const n = Number(value ?? 0);
  return n.toLocaleString('es-UY', {
    style: 'currency',
    currency: 'UYU',
    maximumFractionDigits: 0,
  });
}

// Número de pedido con relleno de ceros, ej: 25 -> "#00025"
export function formatPedidoId(id) {
  return `#${String(id).padStart(5, '0')}`;
}