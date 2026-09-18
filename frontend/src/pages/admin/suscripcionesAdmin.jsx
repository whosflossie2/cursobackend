import { useEffect, useState } from 'react';
import { suscripcionesApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';
import { Loader, EmptyState, ErrorState } from '../../components/State';

const ESTADOS = ['activa', 'pausada', 'cancelada'];

const COLOR_ESTADO = {
  activa: 'bg-green-500/20 text-green-700',
  pausada: 'bg-yellow-500/20 text-yellow-700',
  cancelada: 'bg-red-500/20 text-red-700',
};

const LABEL_FRECUENCIA = { semanal: 'Semanal', quincenal: 'Quincenal', mensual: 'Mensual' };

export default function SuscripcionesAdmin() {
  const [suscripciones, setSuscripciones] = useState(null);
  const [error, setError] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [actualizando, setActualizando] = useState(null);

  const cargar = () => {
    suscripcionesApi
      .list()
      .then((data) => setSuscripciones(Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray) ?? []))
      .catch(() => setError(true));
  };

  useEffect(cargar, []);

  const cambiarEstado = async (suscripcion, nuevoEstado) => {
    if (nuevoEstado === suscripcion.estado) return;
    setActualizando(suscripcion.id);
    try {
      await suscripcionesApi.updateEstadoAdmin(suscripcion.id, nuevoEstado);
      setSuscripciones((prev) => prev.map((s) => (s.id === suscripcion.id ? { ...s, estado: nuevoEstado } : s)));
    } catch {
      alert('No se pudo actualizar el estado. Probá de nuevo.');
    } finally {
      setActualizando(null);
    }
  };

  const lista = (suscripciones ?? []).filter((s) => !filtroEstado || s.estado === filtroEstado);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl">Suscripciones</h1>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="bg-bg border hairline px-3 py-2 text-sm"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorState message="No pudimos cargar las suscripciones." />}
      {!error && suscripciones === null && <Loader />}
      {suscripciones && suscripciones.length === 0 && <EmptyState title="Todavía no hay suscripciones" />}
      {suscripciones && suscripciones.length > 0 && lista.length === 0 && (
        <EmptyState title="No hay suscripciones con ese estado" />
      )}

      {lista.length > 0 && (
        <div className="overflow-x-auto border hairline">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Frecuencia</th>
                <th className="px-4 py-3">Precio</th>
                <th className="px-4 py-3">Próxima entrega</th>
                <th className="px-4 py-3">Envío</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {lista.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <div>{[s.nombre_cliente, s.apellido_cliente].filter(Boolean).join(' ') || '—'}</div>
                    <div className="text-xs text-muted">{s.email_cliente}</div>
                  </td>
                  <td className="px-4 py-3">{s.plan_nombre}</td>
                  <td className="px-4 py-3">{LABEL_FRECUENCIA[s.frecuencia] ?? s.frecuencia}</td>
                  <td className="px-4 py-3">{formatPrice(s.precio)}</td>
                  <td className="px-4 py-3">
                    {s.proxima_entrega ? new Date(s.proxima_entrega).toLocaleDateString('es-UY') : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {s.tipo_envio === 'domicilio'
                      ? `${s.departamento ?? ''}${s.ciudad ? ', ' + s.ciudad : ''}`
                      : 'Retiro en local'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={s.estado}
                      disabled={actualizando === s.id}
                      onChange={(e) => cambiarEstado(s, e.target.value)}
                      className={`text-xs px-2 py-1 rounded border-none disabled:opacity-50 ${COLOR_ESTADO[s.estado] ?? ''}`}
                    >
                      {ESTADOS.map((estado) => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>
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