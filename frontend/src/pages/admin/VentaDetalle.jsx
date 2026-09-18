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
  const [comprobante, setComprobante] = useState(null);
  const [generandoComprobante, setGenerandoComprobante] = useState(false);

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
    ventasApi
      .getComprobante(id)
      .then((data) => setComprobante(data))
      .catch(() => setComprobante(null)); // todavía no tiene, no es un error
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

  const descargarComprobante = async () => {
    setGenerandoComprobante(true);
    try {
      // Genera el comprobante si todavía no existe (idempotente) y baja
      // directo el PDF, así el botón funciona igual la primera vez que
      // en las siguientes.
      const nuevo = comprobante || (await ventasApi.generarComprobante(venta.id));
      setComprobante(nuevo);
      const numero = `${nuevo.serie}-${String(nuevo.numero).padStart(6, '0')}`;
      await ventasApi.descargarComprobantePdf(venta.id, numero);
    } catch (err) {
      alert('No se pudo generar el comprobante. Probá de nuevo.');
    } finally {
      setGenerandoComprobante(false);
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

      <div className="border hairline p-5 mb-8 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xs uppercase tracking-wide text-muted mb-1">Comprobante</h2>
          {comprobante ? (
            <p className="text-sm">
              Recibo N.º {comprobante.serie}-{String(comprobante.numero).padStart(6, '0')}
            </p>
          ) : (
            <p className="text-sm text-muted">Todavía no se generó un comprobante para este pedido.</p>
          )}
          <p className="text-xs text-muted mt-1">
            Es un recibo interno numerado, no un comprobante fiscal electrónico (CFE) ante la DGI.
          </p>
        </div>
        <button
          onClick={descargarComprobante}
          disabled={generandoComprobante}
          className="border hairline px-4 py-2 text-xs uppercase tracking-wide hover:bg-surface disabled:opacity-50"
        >
          {generandoComprobante ? 'Generando…' : comprobante ? 'Descargar PDF' : 'Generar comprobante'}
        </button>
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
          <span>{formatPrice((venta.total ?? 0) - (venta.costo_envio ?? 0) + (venta.descuento ?? 0))}</span>
        </div>
        {venta.descuento > 0 && (
          <div className="flex justify-between">
            <span className="text-muted">Descuento {venta.cupon_codigo ? `(${venta.cupon_codigo})` : ''}</span>
            <span>-{formatPrice(venta.descuento)}</span>
          </div>
        )}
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