import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ventasApi } from '../api/resources';
import { formatPrice, formatPedidoId } from '../utils/format';
import { Loader, EmptyState, ErrorState } from '../components/State';

const ETIQUETA_ESTADO = {
  pendiente: 'Pendiente de pago',
  pagado: 'Pago aprobado',
  preparando: 'Preparando tu pedido',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

const COLOR_ESTADO = {
  pendiente: 'bg-yellow-500/20 text-yellow-700',
  pagado: 'bg-blue-500/20 text-blue-700',
  preparando: 'bg-purple-500/20 text-purple-700',
  enviado: 'bg-indigo-500/20 text-indigo-700',
  entregado: 'bg-green-500/20 text-green-700',
  cancelado: 'bg-red-500/20 text-red-700',
};

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    ventasApi
      .misPedidos()
      .then((data) => setPedidos(Array.isArray(data) ? data : []))
      .catch(() => setError(true));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-5 py-12">
      <h1 className="font-display text-2xl mb-8">Mis pedidos</h1>

      {error && <ErrorState message="No pudimos cargar tus pedidos." />}
      {!error && pedidos === null && <Loader />}
      {pedidos && pedidos.length === 0 && (
        <EmptyState title="Todavía no hiciste ningún pedido" hint="Cuando compres algo, lo vas a ver acá." />
      )}

      {pedidos && pedidos.length > 0 && (
        <div className="divide-y hairline border-t border-b hairline">
          {pedidos.map((p) => (
            <Link
              key={p.id}
              to={`/mis-pedidos/${p.id}`}
              className="flex items-center justify-between py-4 hover:opacity-70 transition"
            >
              <div>
                <p className="text-sm font-medium">{formatPedidoId(p.id)}</p>
                <p className="text-xs text-muted">
                  {p.fecha ? new Date(p.fecha).toLocaleDateString('es-UY') : ''}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className={`text-xs px-2 py-1 rounded ${COLOR_ESTADO[p.estado] ?? ''}`}>
                  {ETIQUETA_ESTADO[p.estado] ?? p.estado}
                </span>
                <span className="text-sm">{formatPrice(p.total)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}