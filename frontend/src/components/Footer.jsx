import { Link } from 'react-router-dom';
import Newsletter from './Newsletter';

const EXPLORAR = [
  { label: 'Catálogo', to: '/catalogo' },
  { label: 'Suscripción', to: '/suscripciones' },
  { label: 'Carrito', to: '/carrito' },
  { label: 'Mi cuenta', to: '/mi-cuenta' },
];

export default function Footer() {
  return (
    <>
      <Newsletter />

      <footer className="overflow-hidden bg-cafe text-bg">
        <div className="shell grid gap-14 pb-16 pt-16 md:grid-cols-[1.4fr_1fr_1fr] md:pt-24">
          <p className="max-w-sm text-[15px] leading-relaxed text-bg/75">
            Cafés de origen, seleccionados directamente en la finca. Tostado en pequeños lotes. Hecho en Uruguay.
          </p>

          <div>
            <h4 className="eyebrow mb-6 text-bg/50">Explorar</h4>
            <ul className="space-y-3 text-sm">
              {EXPLORAR.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link-underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="eyebrow mb-6 text-bg/50">Ayuda</h4>
            <ul className="space-y-3 text-sm text-bg/85">
              <li>Envíos y devoluciones</li>
              <li>Cómo moler tu café</li>
              <li>
                <a href="mailto:florenciafuentesmdz@gmail.com" className="link-underline">
                  Contacto
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Wordmark gigante, recortado contra el borde inferior */}
        <p
          aria-hidden
          className="font-display select-none whitespace-nowrap px-[var(--gutter)] text-center leading-[0.76] text-terracota"
          style={{ fontSize: 'min(23vw, 24rem)', fontStretch: '108%', letterSpacing: '-0.04em', marginBottom: '0.04em' }}
        >
          TERRA
        </p>

        <div className="border-t border-bg/15">
          <p className="eyebrow shell py-6 text-center text-[10px] text-bg/50">
            © {new Date().getFullYear()} TERRA — Cafés de origen
          </p>
        </div>
      </footer>
    </>
  );
}