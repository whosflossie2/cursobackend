import { toImageUrl } from './format';

// Las fotos de producto de la base son URLs de Unsplash pedidas a tamaño
// completo (w=1170 con q=80). Acá las pedimos al tamaño que realmente se
// muestra, con formato moderno automático (auto=format => WebP/AVIF según
// el navegador). Cualquier otra URL (ej: /uploads del backend) pasa igual.
const UNSPLASH = /^https?:\/\/images\.unsplash\.com\//i;

export function sizedImage(url, width, quality = 72) {
  if (!url || !UNSPLASH.test(url)) return url;
  try {
    const u = new URL(url);
    u.searchParams.set('w', String(width));
    u.searchParams.set('q', String(quality));
    u.searchParams.set('auto', 'format');
    return u.toString();
  } catch {
    return url;
  }
}

export function srcSetFor(url, widths = []) {
  if (!url || !UNSPLASH.test(url) || widths.length === 0) return undefined;
  return widths.map((w) => `${sizedImage(url, w)} ${w}w`).join(', ');
}

// Todas las imágenes de un producto, en orden y sin repetidas:
// primero la imagen principal (productos.imagen) y después la galería
// subida desde el admin (producto.imagenes[]).
// La tarjeta usa la [0] y, si existe, la [1] para el cambio al hacer hover.
export function getProductImages(producto) {
  if (!producto) return [];
  const galeria = producto.imagenes ?? producto.productos_imagenes ?? [];
  const urls = [producto.imagen, ...galeria.map((i) => i?.url)]
    .filter(Boolean)
    .map(toImageUrl);
  return [...new Set(urls)];
}