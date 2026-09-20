import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ProductImage';
import CheckoutSteps from '../components/CheckoutSteps';
import { formatPrice } from '../utils/format';
import { EmptyState } from '../components/State';

export default function Carrito() {
  const { items, updateQty, removeItem, total } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16">
        <EmptyState title="Tu carrito está vacío" hint="Explorá el catálogo y encontrá algo lindo." />
        <div className="text-center">
          <Link to="/catalogo" className="text-xs uppercase tracking-wide link-underline">
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 pt-8 pb-16 md:pt-12">
      <div className="flex items-center justify-between mb-10 pb-6 border-b hairline">
        <h1 className="font-display text-3xl md:text-4xl tracking-tight">Tu carrito</h1>
        <CheckoutSteps current="carrito" />
      </div>

      <div className="grid md:grid-cols-3 gap-10">
        {/* Left: items */}
        <div className="md:col-span-2">
          <div className="divide-y hairline border-t border-b hairline">
            {items.map((item) => {
              const stockDisponible = typeof item.stock === 'number' ? item.stock : null;
              const alcanzoElMaximo = stockDisponible !== null && item.cantidad >= stockDisponible;
              return (
                <div key={item.id} className="flex gap-4 py-5">
                  <ProductImage src={item.imagen} alt={item.nombre} className="w-20 h-24 object-cover bg-surface shrink-0" />
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="flex justify-between items-start gap-4">
                      <p className="text-sm">{item.nombre}</p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-muted hover:text-ink link-underline whitespace-nowrap"
                      >
                        Quitar
                      </button>
                    </div>
                    <p className="text-xs text-muted">{formatPrice(item.precio)}</p>
                    {alcanzoElMaximo && (
                      <p className="text-xs text-accent">Llegaste al stock disponible</p>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center border hairline w-max">
                        <button className="px-2.5 py-1" onClick={() => updateQty(item.id, item.cantidad - 1)}>
                          −
                        </button>
                        <span className="px-3 text-sm">{item.cantidad}</span>
                        <button
                          className="px-2.5 py-1 disabled:opacity-30 disabled:cursor-not-allowed"
                          onClick={() => updateQty(item.id, item.cantidad + 1)}
                          disabled={alcanzoElMaximo}
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm">{formatPrice(item.precio * item.cantidad)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Link to="/catalogo" className="inline-block mt-6 text-xs uppercase tracking-wide link-underline">
            ← Seguir comprando
          </Link>
        </div>

        {/* Right: total */}
        <aside className="bg-surface px-6 py-6 h-max md:sticky md:top-24">
          <h2 className="text-xs uppercase tracking-widest text-muted mb-5">Total</h2>
          <div className="text-sm space-y-2">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Envío</span>
              <span>Se calcula en el checkout</span>
            </div>
            <div className="flex justify-between font-display text-lg pt-3 mt-1 border-t hairline text-ink">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate(isAuthenticated ? '/checkout' : '/login?next=/checkout')}
            className="w-full mt-6 bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition"
          >
            Ir a pagar
          </button>
        </aside>
      </div>
    </div>
  );
}