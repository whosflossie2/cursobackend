import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X, Minus, Plus, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCartUI } from '../context/CartUIContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from './ProductImage';
import { formatPrice } from '../utils/format';
import { ENVIO_GRATIS_DESDE } from '../utils/envio';

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

// Carrito lateral. NO tiene lógica propia de carrito: usa el mismo
// CartContext de siempre (addItem/updateQty/removeItem/total) y la misma
// regla que /carrito para "Ir a pagar" (login primero si hace falta).
export default function CartDrawer() {
  const { isOpen, closeCart } = useCartUI();
  const { items, updateQty, removeItem, total, count } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const returnFocusRef = useRef(null);

  // Al navegar a otra página, el carrito se cierra solo
  useEffect(() => {
    closeCart();
  }, [location.pathname, closeCart]);

  // Scroll bloqueado, Escape para cerrar, foco atrapado dentro del panel
  useEffect(() => {
    if (!isOpen) return;
    returnFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => closeBtnRef.current?.focus(), 50);

    const onKey = (e) => {
      if (e.key === 'Escape') return closeCart();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const nodes = panelRef.current.querySelectorAll(FOCUSABLE);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, [isOpen, closeCart]);

  const irAPagar = () => {
    closeCart();
    navigate(isAuthenticated ? '/checkout' : '/login?next=/checkout');
  };

  const faltan = Math.max(0, ENVIO_GRATIS_DESDE - total);
  const progreso = Math.min(100, (total / ENVIO_GRATIS_DESDE) * 100);

  return (
    <div className="drawer-root fixed inset-0 z-[60]" data-open={isOpen} inert={!isOpen}>
      <div className="drawer-backdrop absolute inset-0 bg-ink/45" onClick={closeCart} aria-hidden />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className="drawer-panel absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-bg"
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-ink/10 px-6">
          <h2 className="eyebrow">
            Carrito <span className="tabular-nums">({count})</span>
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="-mr-2 flex h-10 w-10 items-center justify-center"
          >
            <X size={22} strokeWidth={1.25} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center px-6 pb-16">
            <p className="display t-l">Tu carrito está vacío</p>
            <p className="mt-4 max-w-xs text-sm text-muted">Explorá el catálogo y encontrá tu próximo café.</p>
            <Link to="/catalogo" onClick={closeCart} className="btn-line mt-8 self-start hover:bg-ink hover:text-bg">
              Ir al catálogo <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        ) : (
          <>
            {/* Envío gratis: barra fina, sin adornos */}
            <div className="shrink-0 border-b border-ink/10 px-6 py-4">
              <p className="eyebrow text-[10px] text-ink/80">
                {faltan > 0
                  ? `Te faltan ${formatPrice(faltan)} para el envío gratis`
                  : 'Tenés envío gratis en este pedido'}
              </p>
              <div className="mt-3 h-px w-full bg-ink/15">
                <div
                  className="h-px bg-terracota transition-[width] duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
                  style={{ width: `${progreso}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {items.map((item) => {
                const stockDisponible = typeof item.stock === 'number' ? item.stock : null;
                const alcanzoElMaximo = stockDisponible !== null && item.cantidad >= stockDisponible;
                return (
                  <li key={item.id} className="flex gap-4 py-6">
                    <Link
                      to={`/productos/${item.id}`}
                      onClick={closeCart}
                      className="block h-28 w-[5.5rem] shrink-0 overflow-hidden bg-surface"
                    >
                      <ProductImage src={item.imagen} alt={item.nombre} className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to={`/productos/${item.id}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-[13px] leading-snug"
                        >
                          {item.nombre}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="eyebrow link-underline shrink-0 text-[10px] text-muted hover:text-ink"
                        >
                          Quitar
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-muted">{formatPrice(item.precio)}</p>
                      {alcanzoElMaximo && <p className="mt-1 text-[11px] text-accent">Llegaste al stock disponible</p>}

                      <div className="mt-auto flex items-end justify-between pt-3">
                        <div className="flex items-center border border-ink/25">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.cantidad - 1)}
                            aria-label="Restar uno"
                            className="flex h-9 w-9 items-center justify-center"
                          >
                            <Minus size={13} strokeWidth={1.5} />
                          </button>
                          <span className="w-7 text-center text-sm tabular-nums">{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.cantidad + 1)}
                            disabled={alcanzoElMaximo}
                            aria-label="Sumar uno"
                            className="flex h-9 w-9 items-center justify-center disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus size={13} strokeWidth={1.5} />
                          </button>
                        </div>
                        <p className="text-sm tabular-nums">{formatPrice(item.precio * item.cantidad)}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="shrink-0 border-t border-ink/15 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow">Subtotal</span>
                <span className="font-display text-xl tabular-nums">{formatPrice(total)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">El envío se calcula en el checkout.</p>

              <button
                type="button"
                onClick={irAPagar}
                className="mt-5 flex h-14 w-full items-center justify-center gap-3 bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-bg transition-colors duration-500 hover:bg-terracota"
              >
                Ir a pagar <ArrowRight size={14} strokeWidth={1.5} />
              </button>
              <Link
                to="/carrito"
                onClick={closeCart}
                className="eyebrow link-underline mx-auto mt-4 block w-max text-center text-[10px]"
              >
                Ver carrito completo
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}