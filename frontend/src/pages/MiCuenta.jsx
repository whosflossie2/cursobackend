import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ventasApi } from '../api/resources';
import { formatPrice, formatPedidoId } from '../utils/format';
import { Loader, EmptyState, ErrorState } from '../components/State';

const ETIQUETA_ESTADO = {
  pendiente: 'PENDIENTE',
  pagado: 'PAGADO',
  preparando: 'PREPARANDO',
  enviado: 'ENVIADO',
  entregado: 'ENTREGADO',
  cancelado: 'CANCELADO',
};

const COLOR_ESTADO = {
  pendiente: 'bg-yellow-500/20 text-yellow-700',
  pagado: 'bg-blue-500/20 text-blue-700',
  preparando: 'bg-purple-500/20 text-purple-700',
  enviado: 'bg-indigo-500/20 text-indigo-700',
  entregado: 'bg-green-500/20 text-green-700',
  cancelado: 'bg-red-500/20 text-red-700',
};

export default function MiCuenta() {
  const { user } = useAuth();
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    ventasApi
      .misPedidos()
      .then((data) => setPedidos(Array.isArray(data) ? data : []))
      .catch(() => setError(true));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="font-display text-2xl mb-1">Hola, {user?.nombre ?? 'Bienvenido'}</h1>
      <p className="text-sm text-muted mb-10">Acá podés ver el historial de tus compras.</p>

      <h2 className="text-xs uppercase tracking-wide text-muted mb-3">Mis pedidos</h2>

      {error && <ErrorState message="No pudimos cargar tus pedidos." />}
      {!error && pedidos === null && <Loader />}
      {pedidos && pedidos.length === 0 && (
        <EmptyState title="Todavía no hiciste ningún pedido" hint="Cuando compres algo, lo vas a ver acá." />
      )}

      {pedidos && pedidos.length > 0 && (
        <div className="divide-y hairline border-t border-b hairline">
          {pedidos.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-4">
              <div>
                <p className="text-sm font-medium">{formatPedidoId(p.id)}</p>
                <p className="text-xs text-muted">
                  {p.fecha ? new Date(p.fecha).toLocaleDateString('es-UY') : ''}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm">{formatPrice(p.total)}</span>
                <span className={`text-[10px] font-medium px-2 py-1 rounded ${COLOR_ESTADO[p.estado] ?? ''}`}>
                  {ETIQUETA_ESTADO[p.estado] ?? p.estado}
                </span>
                <Link to={`/mis-pedidos/${p.id}`} className="text-xs uppercase tracking-wide link-underline">
                  Ver pedido
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}