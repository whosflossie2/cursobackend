import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductImage from './ProductImage';
import { HERO } from '../content/home';

// Hero editorial: la fotografía ocupa ~62% y un bloque de color sólido
// sostiene el mensaje. Nada centrado, nada de "título + subtítulo + botón".
// Desktop: foto | bloque. Mobile: foto arriba, bloque abajo (composición propia).
export default function Hero() {
  return (
    <section className="grid lg:h-[calc(100svh-6.5rem)] lg:max-h-[940px] lg:min-h-[620px] lg:grid-cols-[62fr_38fr]">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface sm:aspect-[16/11] lg:aspect-auto">
        <ProductImage
          src={HERO.image}
          alt={HERO.alt}
          widths={[900, 1400, 2000]}
          sizes="(min-width: 1024px) 62vw, 100vw"
          eager
          className="hero-img absolute inset-0 h-full w-full object-cover"
        />
      </div>

      <div className="flex min-h-[26rem] flex-col justify-between gap-14 bg-terracota px-[var(--gutter)] pb-10 pt-8 text-bg lg:gap-10 lg:px-12 lg:pb-12 lg:pt-10">
        <p className="eyebrow hero-fade text-bg/85" style={{ '--d': '200ms' }}>
          {HERO.eyebrow}
        </p>

        <h1 className="display t-hero" aria-label={HERO.titleLines.join(' ')}>
          {HERO.titleLines.map((line, i) => (
            <span key={line} className="hero-line" aria-hidden>
              <span className="hero-rise" style={{ '--d': `${250 + i * 130}ms` }}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="hero-fade" style={{ '--d': '800ms' }}>
          <p className="max-w-[18rem] text-[15px] leading-relaxed text-bg/85">{HERO.text}</p>
          <Link to={HERO.cta.to} className="btn-line mt-8 hover:bg-bg hover:text-terracota">
            {HERO.cta.label} <ArrowRight size={14} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}