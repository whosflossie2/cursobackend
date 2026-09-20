import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCartUI } from '../context/CartUIContext';
import { useCategorias, useNavItems } from '../hooks/useCatalogData';

// "Buenos días" antes de las 12, "Buenas tardes" hasta las 19, después
// "Buenas noches". Saludamos por el nombre sin exponer datos internos.
function saludoSegunHora() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function Wordmark({ className = '' }) {
  return (
    <Link to="/" className={`inline-flex flex-col leading-none ${className}`} aria-label="TERRA — Cafés de origen">
      <span className="font-display text-[1.65rem] md:text-[1.9rem]" style={{ fontStretch: '108%', letterSpacing: '-0.02em' }}>
        TERRA
      </span>
      <span className="eyebrow mt-1 hidden text-[8px] tracking-[0.34em] text-muted sm:block">Cafés de origen</span>
    </Link>
  );
}

export default function Header() {
  const { data: categoriasData } = useCategorias();
  const { data: navItemsData } = useNavItems();
  const categorias = categoriasData ?? [];
  const navItems = navItemsData ?? [];

  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { count } = useCart();
  const { openCart, isOpen: cartOpen } = useCartUI();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);

  // Si le da click a "Iniciar sesión" en cualquier página, que vuelva ahí.
  const loginUrl = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
  const params = new URLSearchParams(location.search);
  const categoriaActiva = params.get('categoria');
  const path = location.pathname.toLowerCase();

  // Sticky discreto: se esconde al bajar y vuelve apenas se sube. Un solo
  // listener pasivo, throttled con rAF (no hay trabajo por cada pixel).
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (y < 120) setHidden(false);
      else if (y > lastY + 6) setHidden(true);
      else if (y < lastY - 6) setHidden(false);
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Pequeño "salto" del contador cuando se agrega algo al carrito
  useEffect(() => {
    if (count > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 500);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
    prevCount.current = count;
  }, [count]);

  // Cerrar el menú al navegar + bloquear el scroll mientras está abierto
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const links = [
    { key: 'todo', label: 'Ver todo', to: '/catalogo', active: path === '/catalogo' && !categoriaActiva },
    ...categorias.map((c) => ({
      key: `c${c.id}`,
      label: c.nombre,
      to: `/catalogo?categoria=${c.id}`,
      active: path === '/catalogo' && categoriaActiva === String(c.id),
    })),
    ...navItems.map((n) => ({
      key: `n${n.id}`,
      label: n.nombre,
      to: n.url,
      active: path === String(n.url).split('?')[0].toLowerCase(),
    })),
  ];

  const salir = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const cuentaLabel = isAdmin
    ? 'Cuenta admin'
    : `${saludoSegunHora()}, ${user?.nombre || 'bienvenido/a'}`;

  const CartButton = (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Abrir carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`}
      aria-haspopup="dialog"
      aria-expanded={cartOpen}
      className="eyebrow nav-link flex items-center gap-1.5"
    >
      Carrito
      <span className={`inline-block tabular-nums ${bump ? 'bump' : ''}`}>({count})</span>
    </button>
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${scrolled ? 'bg-bg/92 backdrop-blur-md border-b border-ink/10' : 'bg-bg border-b border-transparent'}`}
      >
        <div className="shell grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center gap-4 xl:grid-cols-[auto_1fr_auto] xl:gap-10">
          {/* Mobile / tablet: hamburguesa a la izquierda */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            className="-ml-1 flex h-10 w-10 items-center justify-center xl:hidden"
          >
            <span className="flex w-6 flex-col gap-[7px]" aria-hidden>
              <span className="block h-px w-full bg-ink" />
              <span className="block h-px w-4 bg-ink" />
            </span>
          </button>

          {/* Logo: centrado en mobile, a la izquierda en desktop */}
          <div className="justify-self-center xl:justify-self-start">
            <Wordmark />
          </div>

          {/* Desktop: navegación */}
          <nav aria-label="Principal" className="hidden items-center justify-center gap-x-8 xl:flex 2xl:gap-x-10">
            {links.map((l) => (
              <Link
                key={l.key}
                to={l.to}
                aria-current={l.active ? 'page' : undefined}
                className="eyebrow nav-link"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Derecha: sesión + carrito */}
          <div className="flex items-center justify-self-end gap-6">
            <div className="hidden items-center gap-6 xl:flex">
              {isAuthenticated ? (
                <>
                  <span className="eyebrow hidden text-muted 2xl:inline">{cuentaLabel}</span>
                  {isAdmin && (
                    <Link to="/admin" className="eyebrow nav-link">
                      Admin
                    </Link>
                  )}
                  {!isAdmin && user?.cliente_id && (
                    <Link to="/mi-cuenta" className="eyebrow nav-link">
                      Mi cuenta
                    </Link>
                  )}
                  <button type="button" onClick={salir} className="eyebrow nav-link text-muted hover:text-ink">
                    Salir
                  </button>
                </>
              ) : (
                <Link to={loginUrl} className="eyebrow nav-link">
                  Iniciar sesión
                </Link>
              )}
            </div>
            {CartButton}
          </div>
        </div>
      </header>

      {/* Menú mobile: pantalla completa, tipografía grande */}
      <div
        className="menu-root fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-bg"
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        inert={!menuOpen}
      >
        <div className="shell grid h-[var(--header-h)] shrink-0 grid-cols-[1fr_auto_1fr] items-center">
          <span />
          <Wordmark />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
            className="-mr-2 flex h-10 w-10 items-center justify-center justify-self-end"
          >
            <X size={22} strokeWidth={1.25} />
          </button>
        </div>

        <nav aria-label="Menú móvil" className="shell flex flex-1 flex-col justify-center gap-1 py-8">
          {links.map((l, i) => (
            <Link
              key={l.key}
              to={l.to}
              className="menu-item display block border-b border-ink/10 py-3 text-[clamp(2rem,9.5vw,3.25rem)] leading-none"
              style={{ '--d': `${120 + i * 45}ms` }}
              aria-current={l.active ? 'page' : undefined}
            >
              <span className={l.active ? 'text-terracota' : ''}>{l.label}</span>
            </Link>
          ))}
        </nav>

        <div className="shell menu-item flex shrink-0 flex-col gap-4 border-t border-ink/10 py-6" style={{ '--d': '420ms' }}>
          {isAuthenticated ? (
            <>
              <p className="eyebrow text-muted">{cuentaLabel}</p>
              <div className="flex flex-wrap gap-x-8 gap-y-3">
                {isAdmin && (
                  <Link to="/admin" className="eyebrow">
                    Admin
                  </Link>
                )}
                {!isAdmin && user?.cliente_id && (
                  <Link to="/mi-cuenta" className="eyebrow">
                    Mi cuenta
                  </Link>
                )}
                <button type="button" onClick={salir} className="eyebrow text-left">
                  Salir
                </button>
              </div>
            </>
          ) : (
            <Link to={loginUrl} className="eyebrow">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </>
  );
}