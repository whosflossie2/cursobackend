import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ventasApi } from '../api/resources';
import { formatPrice } from '../utils/format';

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Tu POST /ventas espera { cliente_id, total, productos: [{producto_id, cantidad, precio}] }
      // y crea los detalles_ventas por vos — no hace falta llamar a /detallesVentas aparte.
      await ventasApi.create({
        cliente_id: user?.cliente_id,
        total,
        productos: items.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio: item.precio,
        })),
      });

      clearCart();
      setOk(true);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No pudimos confirmar el pedido. Revisá que el backend esté corriendo.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (ok) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">¡Gracias por tu compra!</h1>
        <p className="text-sm text-muted mb-8">Te vamos a contactar para coordinar la entrega.</p>
        <button onClick={() => navigate('/catalogo')} className="text-xs uppercase tracking-wide link-underline">
          Seguir comprando
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="font-display text-2xl mb-6">Confirmar pedido</h1>

      {!user?.cliente_id && (
        <div className="border border-accent/40 bg-accent-soft text-accent text-xs px-4 py-3 mb-6">
          Tu cuenta todavía no tiene un cliente vinculado (tu backend no crea
          ese vínculo automáticamente al registrarte). Puede que la venta se
          guarde sin cliente asociado hasta que lo vinculen desde phpMyAdmin.
        </div>
      )}

      <div className="divide-y hairline border-t border-b hairline text-sm mb-8">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between py-3">
            <span>
              {item.nombre} × {item.cantidad}
            </span>
            <span>{formatPrice(item.precio * item.cantidad)}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between mb-8 font-display text-xl">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>

      {error && <p className="text-xs text-accent mb-4">{error}</p>}

      <form onSubmit={handleSubmit}>
        <button
          disabled={loading}
          className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Confirmando…' : 'Confirmar pedido'}
        </button>
      </form>
    </div>
  );
}
