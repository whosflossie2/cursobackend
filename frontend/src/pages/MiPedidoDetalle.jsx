import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ventasApi } from '../api/resources';
import { formatPrice, formatPedidoId } from '../utils/format';
import { Loader, ErrorState } from '../components/State';

// Pasos del seguimiento, en orden. "cancelado" no forma parte de esta
// línea de tiempo: si el pedido está cancelado, mostramos un aviso aparte.
const PASOS = [
  { key: 'pendiente', label: 'Pendiente' },
  { key: 'pagado', label: 'Pago aprobado' },
  { key: 'preparando', label: 'Preparando' },
  { key: 'enviado', label: 'Enviado' },
  { key: 'entregado', label: 'Entregado' },
];

export default function MiPedidoDetalle() {
  const { id } = useParams();
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    ventasApi
      .miPedido(id)
      .then((data) => setPedido(Array.isArray(data) ? data[0] : data))
      .catch(() => setError(true));
  }, [id]);

  if (error) return <ErrorState message="No pudimos cargar este pedido, o no es tuyo." />;
  if (!pedido) return <Loader />;

  const productos = pedido.productos ?? [];
  const cancelado = pedido.estado === 'cancelado';
  const pasoActual = PASOS.findIndex((p) => p.key === pedido.estado);

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <Link to="/mi-cuenta" className="text-xs uppercase tracking-wide link-underline text-muted">
        ← Volver a mis pedidos
      </Link>

      <h1 className="font-display text-2xl mt-4 mb-8">Pedido {formatPedidoId(pedido.id)}</h1>

      {cancelado ? (
        <div className="border border-accent/40 bg-accent-soft text-accent text-sm px-4 py-3 mb-8">
          Este pedido fue cancelado.
        </div>
      ) : (
        <div className="mb-10">
          <div className="flex items-center">
            {PASOS.map((paso, i) => (
              <div key={paso.key} className="flex-1 flex items-center last:flex-none">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      i <= pasoActual ? 'bg-primary' : 'bg-line'
                    }`}
                  />
                  <span className={`text-[10px] uppercase tracking-wide text-center ${
                    i <= pasoActual ? 'text-ink' : 'text-muted'
                  }`}>
                    {paso.label}
                  </span>
                </div>
                {i < PASOS.length - 1 && (
                  <div className={`h-px flex-1 mb-5 ${i < pasoActual ? 'bg-primary' : 'bg-line'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {pedido.departamento && (
        <p className="text-sm text-muted mb-6">Envío a: {pedido.departamento}</p>
      )}

      <h2 className="text-xs uppercase tracking-wide text-muted mb-3">Productos</h2>
      <div className="divide-y hairline border-t border-b hairline text-sm mb-6">
        {productos.map((p) => (
          <div key={p.id} className="flex justify-between py-3">
            <span>
              {p.producto_nombre ?? `Producto #${p.producto_id}`} × {p.cantidad}
            </span>
            <span>{formatPrice(p.precio * p.cantidad)}</span>
          </div>
        ))}
      </div>

      <div className="text-sm space-y-1 ml-auto max-w-xs">
        <div className="flex justify-between">
          <span className="text-muted">Subtotal</span>
          <span>{formatPrice((pedido.total ?? 0) - (pedido.costo_envio ?? 0) + (pedido.descuento ?? 0))}</span>
        </div>
        {pedido.descuento > 0 && (
          <div className="flex justify-between">
            <span className="text-muted">Descuento {pedido.cupon_codigo ? `(${pedido.cupon_codigo})` : ''}</span>
            <span>-{formatPrice(pedido.descuento)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted">Envío</span>
          <span>{pedido.costo_envio ? formatPrice(pedido.costo_envio) : 'Gratis'}</span>
        </div>
        <div className="flex justify-between font-display text-lg pt-2">
          <span>Total</span>
          <span>{formatPrice(pedido.total)}</span>
        </div>
      </div>
    </div>
  );
}