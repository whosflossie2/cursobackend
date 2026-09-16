function placeholderFor(name = '') {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='750'>
    <rect width='100%' height='100%' fill='%23F4F4F2'/>
    <text x='50%' y='52%' font-family='Archivo, sans-serif' font-weight='800' font-size='64' fill='%23111110' text-anchor='middle' dominant-baseline='middle'>${initials || '?'}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}

export default function ProductImage({ src, alt, className }) {
  const fallback = placeholderFor(alt);
  return (
    <img
      src={src || fallback}
      alt={alt || 'Producto'}
      loading="lazy"
      className={className}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallback;
      }}
    />
  );
}