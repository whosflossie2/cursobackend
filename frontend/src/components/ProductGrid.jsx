import ProductCard from './ProductCard';
import Reveal from './Reveal';

const GRID = 'grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-7 md:gap-y-16 xl:grid-cols-4';

// Grilla de productos. Cada tarjeta entra con fade + translateY; el stagger
// se calcula por COLUMNA (no por índice) para que las filas de abajo no
// esperen segundos a aparecer.
export default function ProductGrid({ productos, columnsForStagger = 4 }) {
  return (
    <div className={GRID}>
      {productos.map((p, i) => (
        <Reveal key={p.id} delay={(i % columnsForStagger) * 90}>
          <ProductCard producto={p} priority={i < 2} />
        </Reveal>
      ))}
    </div>
  );
}

// Mientras carga: bloques del mismo tamaño que las fotos (cero saltos de layout)
export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className={GRID} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse bg-surface" />
          <div className="mt-4 h-3 w-3/4 animate-pulse bg-surface" />
          <div className="mt-3 h-3 w-1/4 animate-pulse bg-surface" />
        </div>
      ))}
    </div>
  );
}