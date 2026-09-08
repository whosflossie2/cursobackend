import { useEffect, useState } from 'react';
import { ventasApi, clientesApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';
import { Loader, EmptyState, ErrorState } from '../../components/State';

export default function VentasAdmin() {
  const [ventas, setVentas] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState(null);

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

  return (
    <div>
      <h1 className="font-display text-2xl mb-2">Ventas</h1>
      <p className="text-sm text-muted mb-6">
        Las ventas se generan desde el checkout de la tienda. Acá solo se listan.
      </p>

      {error && <ErrorState message="No pudimos cargar las ventas." />}
      {!error && ventas === null && <Loader />}
      {ventas && ventas.length === 0 && <EmptyState title="Todavía no hay ventas registradas" />}

      {ventas && ventas.length > 0 && (
        <div className="overflow-x-auto border hairline">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3">{v.id}</td>
                  <td className="px-4 py-3">
                    {clientes.find((c) => c.id === v.cliente_id)?.nombre ?? v.cliente_id ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    {v.fecha ? new Date(v.fecha).toLocaleDateString('es-UY') : '—'}
                  </td>
                  <td className="px-4 py-3">{formatPrice(v.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
