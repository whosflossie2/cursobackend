import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ventasApi } from '../../api/resources';
import { formatPrice, formatPedidoId } from '../../utils/format';
import { Loader, ErrorState } from '../../components/State';

const ESTADOS = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado'];

const COLOR_ESTADO = {
  pendiente: 'bg-yellow-500/20 text-yellow-700',
  pagado: 'bg-blue-500/20 text-blue-700',
  preparando: 'bg-purple-500/20 text-purple-700',
  enviado: 'bg-indigo-500/20 text-indigo-700',
  entregado: 'bg-green-500/20 text-green-700',
  cancelado: 'bg-red-500/20 text-red-700',
};

export default function VentaDetalle() {
  const { id } = useParams();
  const [venta, setVenta] = useState(null);
  const [error, setError] = useState(null);
  const [actualizando, setActualizando] = useState(false);

  const cargar = () => {
    ventasApi
      .get(id)
      .then((data) => {
        // El backend puede responder un array [venta] o el objeto directo,
        // según el endpoint — cubrimos los dos casos.
        const v = Array.isArray(data) ? data[0] : data;
        setVenta(v ?? null);
      })
      .catch(() => setError(true));
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const cambiarEstado = async (nuevoEstado) => {
    if (!venta || nuevoEstado === venta.estado) return;
    setActualizando(true);
    try {
      await ventasApi.updateEstado(venta.id, nuevoEstado);
      setVenta((prev) => ({ ...prev, estado: nuevoEstado }));
    } catch (err) {
      alert('No se pudo actualizar el estado. Probá de nuevo.');
    } finally {
      setActualizando(false);
    }
  };

  if (error) return <ErrorState message="No pudimos cargar este pedido." />;
  if (!venta) return <Loader />;

  const productos = venta.productos ?? [];

  return (
    <div className="max-w-2xl">
      <Link to="/admin/ventas" className="text-xs uppercase tracking-wide link-underline text-muted">
        ← Volver a ventas
      </Link>

      <div className="flex items-center justify-between mt-4 mb-8">
        <h1 className="font-display text-2xl">Pedido {formatPedidoId(venta.id)}</h1>
        <select
          value={venta.estado ?? 'pendiente'}
          disabled={actualizando}
          onChange={(e) => cambiarEstado(e.target.value)}
          className={`text-xs px-3 py-1.5 rounded border-none disabled:opacity-50 ${COLOR_ESTADO[venta.estado] ?? ''}`}
        >
          {ESTADOS.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </select>
      </div>

      <div className="border hairline p-5 mb-8">
        <h2 className="text-xs uppercase tracking-wide text-muted mb-2">Cliente</h2>
        <p className="text-sm">{venta.cliente?.nombre ?? 'Cliente no vinculado'}</p>
        {venta.cliente?.email && <p className="text-sm text-muted">{venta.cliente.email}</p>}
        {venta.departamento && <p className="text-sm text-muted mt-1">Envío a: {venta.departamento}</p>}
      </div>

      <h2 className="text-xs uppercase tracking-wide text-muted mb-3">Productos</h2>
      <div className="divide-y hairline border-t border-b hairline text-sm mb-6">
        {productos.length === 0 && <p className="py-3 text-muted">No hay detalle de productos para este pedido.</p>}
        {productos.map((p) => (
          <div key={p.id} className="flex justify-between py-3">
            <span>
              {p.producto_nombre ?? `Producto #${p.producto_id}`} × {p.cantidad}
            </span>
            <span>{formatPrice(p.precio * p.cantidad)}</span>
          </div>
        ))}
      </div>

      <div className="text-sm space-y-1 mb-2 ml-auto max-w-xs">
        <div className="flex justify-between">
          <span className="text-muted">Subtotal</span>
          <span>{formatPrice((venta.total ?? 0) - (venta.costo_envio ?? 0))}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Envío</span>
          <span>{venta.costo_envio ? formatPrice(venta.costo_envio) : 'Gratis'}</span>
        </div>
        <div className="flex justify-between font-display text-lg pt-2">
          <span>Total</span>
          <span>{formatPrice(venta.total)}</span>
        </div>
      </div>
    </div>
  );
}