import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductImage from './ProductImage';
import Reveal from './Reveal';

const TONES = {
  terracota: { box: 'bg-terracota text-bg', btn: 'hover:bg-bg hover:text-terracota', sub: 'text-bg/85' },
  cafe: { box: 'bg-cafe text-bg', btn: 'hover:bg-bg hover:text-cafe', sub: 'text-bg/80' },
  salvia: { box: 'bg-salvia-light text-ink', btn: 'hover:bg-ink hover:text-bg', sub: 'text-ink/75' },
};

// Bloque de color + fotografía a pantalla casi completa. `reverse` invierte
// el orden en desktop (texto/foto -> foto/texto). En mobile siempre apila
// la foto arriba y el bloque abajo.
export default function FeatureSection({ image, imageAlt, eyebrow, title, text, cta, tone = 'terracota', reverse = false }) {
  const t = TONES[tone] ?? TONES.terracota;

  return (
    <section className="grid md:min-h-[78svh] md:grid-cols-2">
      <Reveal
        variant="media"
        className={`relative order-1 aspect-[4/5] bg-surface sm:aspect-[16/11] md:aspect-auto ${reverse ? 'md:order-1' : 'md:order-2'}`}
      >
        <ProductImage
          src={image}
          alt={imageAlt}
          widths={[700, 1100, 1600]}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </Reveal>

      <div
        className={`order-2 flex flex-col justify-between gap-16 px-[var(--gutter)] py-12 md:px-12 md:py-14 lg:px-16 lg:py-16 ${t.box} ${
          reverse ? 'md:order-2' : 'md:order-1'
        }`}
      >
        {eyebrow ? <Reveal as="p" className="eyebrow opacity-80">{eyebrow}</Reveal> : <span />}

        <div>
          <Reveal as="h2" variant="mask" className="display t-xl">
            {title}
          </Reveal>
          {text && (
            <Reveal as="p" delay={180} className={`mt-7 max-w-sm text-[15px] leading-relaxed md:text-base ${t.sub}`}>
              {text}
            </Reveal>
          )}
          {cta && (
            <Reveal delay={320} className="mt-9">
              <Link to={cta.to} className={`btn-line ${t.btn}`}>
                {cta.label} <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}