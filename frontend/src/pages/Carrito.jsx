import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ProductImage';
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
    <div className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-8">Tu carrito</h1>

      <div className="divide-y hairline border-t border-b hairline">
        {items.map((item) => {
          const stockDisponible = typeof item.stock === 'number' ? item.stock : null;
          const alcanzoElMaximo = stockDisponible !== null && item.cantidad >= stockDisponible;
          return (
            <div key={item.id} className="flex gap-4 py-5 items-center">
              <ProductImage src={item.imagen} alt={item.nombre} className="w-20 h-24 object-cover bg-surface" />
              <div className="flex-1">
                <p className="text-sm">{item.nombre}</p>
                <p className="text-xs text-muted mt-1">{formatPrice(item.precio)}</p>
                {alcanzoElMaximo && (
                  <p className="text-xs text-accent mt-1">Llegaste al stock disponible</p>
                )}
              </div>
              <div className="flex items-center border hairline">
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
              <p className="text-sm w-20 text-right">{formatPrice(item.precio * item.cantidad)}</p>
              <button
                onClick={() => removeItem(item.id)}
                className="text-muted hover:text-accent text-xs"
                aria-label="Quitar"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center mt-8">
        <Link to="/catalogo" className="text-xs uppercase tracking-wide link-underline">
          ← Seguir comprando
        </Link>
        <div className="text-right">
          <p className="text-xs text-muted uppercase tracking-wide">Total</p>
          <p className="font-display text-2xl">{formatPrice(total)}</p>
        </div>
      </div>

      <button
        onClick={() => navigate(isAuthenticated ? '/checkout' : '/login?next=/checkout')}
        className="w-full mt-8 bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition"
      >
        Ir a pagar
      </button>
    </div>
  );
}