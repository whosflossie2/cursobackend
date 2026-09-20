import { useRef, useState } from 'react';
import ProductImage from './ProductImage';

const WIDTHS = [700, 1100, 1600];

// Galería: en desktop las fotos van apiladas, grandes, a lo largo de la
// columna (como una nota de revista). En mobile es un carrusel con snap y
// contador. Recibe la lista de URLs ya resueltas (utils/images).
export default function ProductGallery({ images, alt }) {
  const scroller = useRef(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const list = images.length > 0 ? images : [undefined];

  return (
    <div className="relative">
      <div
        ref={scroller}
        onScroll={onScroll}
        className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory overflow-x-auto lg:mx-0 lg:block lg:space-y-4 lg:overflow-visible"
      >
        {list.map((src, i) => (
          <div key={src ?? 'placeholder'} className="aspect-[4/5] w-full shrink-0 snap-center overflow-hidden bg-surface">
            <ProductImage
              src={src}
              alt={i === 0 ? alt : `${alt} — foto ${i + 1}`}
              widths={WIDTHS}
              sizes="(min-width: 1024px) 55vw, 100vw"
              eager={i === 0}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      {list.length > 1 && (
        <p className="eyebrow absolute bottom-4 left-4 bg-bg/90 px-2.5 py-1.5 text-[10px] tabular-nums lg:hidden" aria-hidden>
          {String(index + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
        </p>
      )}
    </div>
  );
}