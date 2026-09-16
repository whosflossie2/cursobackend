const MESSAGE = 'Envío gratis en Montevideo en compras superiores a $3.000 · Cambios sin cargo dentro de los 5 días';

export default function AnnouncementBar() {
  return (
    <div className="group relative overflow-hidden bg-[#E7EFE6] py-2">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {Array.from({ length: 2 }).map((_, i) => (
          <span
            key={i}
            aria-hidden={i > 0}
            className="flex shrink-0 items-center whitespace-nowrap px-6 text-[11px] tracking-[0.15em] uppercase text-ink"
          >
            {MESSAGE}
          </span>
        ))}
      </div>
    </div>
  );
}