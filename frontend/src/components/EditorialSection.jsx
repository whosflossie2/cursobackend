import Reveal from './Reveal';

// Las ideas de marca como composición tipográfica: filas enormes separadas
// por reglas finas, con mucho aire, casi como el índice de una revista.
export default function EditorialSection({ eyebrow, items }) {
  return (
    <section className="section-y">
      <div className="shell">
        {eyebrow && (
          <Reveal as="p" className="eyebrow mb-10 text-muted md:mb-16">
            {eyebrow}
          </Reveal>
        )}

        <ol className="border-t rule">
          {items.map((item, i) => (
            <li
              key={item.title}
              className="group grid items-baseline gap-x-10 gap-y-5 border-b rule py-10 md:grid-cols-[4.5rem_minmax(0,1.5fr)_minmax(0,1fr)] md:py-16"
            >
              <Reveal as="span" delay={i * 60} className="eyebrow text-muted tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </Reveal>

              <Reveal
                as="h3"
                variant="mask"
                delay={i * 60}
                className="display t-xl transition-colors duration-700 group-hover:text-terracota"
              >
                {item.title}
              </Reveal>

              <Reveal as="p" delay={i * 60 + 160} className="max-w-sm text-[15px] leading-relaxed text-ink/75 md:text-base">
                {item.text}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}