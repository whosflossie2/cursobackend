import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';
import Reveal from './Reveal';

// Carrusel horizontal (scroll nativo con snap + flechas), sin librerías.
// Cada tarjeta reutiliza ProductCard tal cual: hereda carrito/stock/hover.
export default function ProductCarousel({ title, productos }) {
  const scrollerRef = useRef(null);
  if (!productos || productos.length === 0) return null;

  const scrollBy = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section className="section-y pb-0" aria-label={title}>
      <div className="shell">
        <div className="mb-8 flex items-end justify-between gap-6 border-t rule pt-8 md:mb-12">
          <Reveal as="h2" variant="mask" className="display t-l">
            {title}
          </Reveal>
          <div className="flex gap-2">
            {[
              { dir: -1, label: 'Anterior', Icon: ArrowLeft },
              { dir: 1, label: 'Siguiente', Icon: ArrowRight },
            ].map(({ dir, label, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => scrollBy(dir)}
                aria-label={label}
                className="flex h-11 w-11 items-center justify-center border border-ink/25 transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-bg"
              >
                <Icon size={16} strokeWidth={1.25} />
              </button>
            ))}
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[var(--gutter)] md:gap-7"
        >
          {productos.map((p) => (
            <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[40%] md:w-[30%] xl:w-[23.5%]">
              <ProductCard producto={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}