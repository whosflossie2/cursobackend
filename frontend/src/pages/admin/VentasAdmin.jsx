import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ventasApi, clientesApi } from '../../api/resources';
import { formatPrice, formatPedidoId } from '../../utils/format';
import { Loader, EmptyState, ErrorState } from '../../components/State';

const ESTADOS = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado'];

const COLOR_ESTADO = {
  pendiente: 'bg-yellow-500/20 text-yellow-700',
  pagado: 'bg-blue-500/20 text-blue-700',
  preparando: 'bg-purple-500/20 text-purple-700',
  enviado: 'bg-indigo-500/20 text-indigo-700',
  entregado: 'bg-green-500/20 text-green-700',
  cancelado: 'bg-red-500/20 text-red-700',
};

export default function VentasAdmin() {
  const [ventas, setVentas] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState(null);
  const [actualizando, setActualizando] = useState(null); // id de la venta que se está guardando

  useEffect(() => {
    ventasApi
      .list()
      .then((data) => setVentas(Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray) ?? []))
      .catch(() => setError(true));
    clientesApi
      .list()
      .then((data) => setClientes(Array.isArray(data) ? data : data?.clientes ?? []))
      .catch(() => setClientes([]));
  }, []);

  // Cambiar el estado directo desde la lista (sin entrar al detalle),
  // pensado para el caso rápido de "marcar como pagado".
  const cambiarEstado = async (venta, nuevoEstado) => {
    if (nuevoEstado === venta.estado) return;
    setActualizando(venta.id);
    try {
      await ventasApi.updateEstado(venta.id, nuevoEstado);
      setVentas((prev) => prev.map((v) => (v.id === venta.id ? { ...v, estado: nuevoEstado } : v)));
    } catch (err) {
      alert('No se pudo actualizar el estado. Probá de nuevo.');
    } finally {
      setActualizando(null);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl mb-2">Ventas</h1>
      <p className="text-sm text-muted mb-6">
        Las ventas se generan desde el checkout de la tienda. Tocá "Ver" para entrar al detalle de un pedido.
      </p>

      {error && <ErrorState message="No pudimos cargar las ventas." />}
      {!error && ventas === null && <Loader />}
      {ventas && ventas.length === 0 && <EmptyState title="Todavía no hay ventas registradas" />}

      {ventas && ventas.length > 0 && (
        <div className="overflow-x-auto border hairline">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Número</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3">{formatPedidoId(v.id)}</td>
                  <td className="px-4 py-3">
                    {clientes.find((c) => c.id === v.cliente_id)?.nombre ?? v.cliente_id ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    {v.fecha ? new Date(v.fecha).toLocaleDateString('es-UY') : '—'}
                  </td>
                  <td className="px-4 py-3">{formatPrice(v.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={v.estado ?? 'pendiente'}
                      disabled={actualizando === v.id}
                      onChange={(e) => cambiarEstado(v, e.target.value)}
                      className={`text-xs px-2 py-1 rounded border-none disabled:opacity-50 ${COLOR_ESTADO[v.estado] ?? ''}`}
                    >
                      {ESTADOS.map((estado) => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/admin/ventas/${v.id}`} className="text-xs uppercase tracking-wide link-underline">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}