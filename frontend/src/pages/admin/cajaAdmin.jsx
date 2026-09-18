import { useEffect, useState } from 'react';
import { cajaApi } from '../../api/resources';
import { formatPrice } from '../../utils/format';
import { Loader, ErrorState, EmptyState } from '../../components/State';

function hoyISO() {
  const hoy = new Date();
  const aaaa = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  return `${aaaa}-${mm}-${dd}`;
}

export default function CajaAdmin() {
  const [fecha, setFecha] = useState(hoyISO());
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState(null);
  const [esperado, setEsperado] = useState('');
  const [contado, setContado] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const [historial, setHistorial] = useState(null);

  const cargarResumen = () => {
    setResumen(null);
    setError(null);
    setGuardadoOk(false);
    cajaApi
      .resumen(fecha)
      .then((data) => {
        setResumen(data);
        setEsperado(data.cierre?.efectivo_esperado ?? '');
        setContado(data.cierre?.efectivo_contado ?? '');
        setObservaciones(data.cierre?.observaciones ?? '');
      })
      .catch(() => setError(true));
  };

  const cargarHistorial = () => {
    cajaApi
      .cierres()
      .then((data) => setHistorial(Array.isArray(data) ? data : []))
      .catch(() => setHistorial([]));
  };

  useEffect(cargarResumen, [fecha]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(cargarHistorial, []);

  const guardarCierre = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setGuardadoOk(false);
    try {
      await cajaApi.guardarCierre({
        fecha,
        efectivo_esperado: esperado,
        efectivo_contado: contado,
        observaciones,
      });
      setGuardadoOk(true);
      cargarResumen();
      cargarHistorial();
    } catch {
      alert('No se pudo guardar el cierre. Probá de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const diferencia =
    esperado !== '' && contado !== '' ? Number(contado) - Number(esperado) : null;

  return (
    <div>
      <h1 className="font-display text-2xl mb-2">Caja diaria</h1>
      <p className="text-sm text-muted mb-6">
        Arriba, lo que registró el sistema ese día (pedidos online). Abajo, el conteo físico de
        caja del local — este sistema no ve las ventas que se hacen en el mostrador, así que esa
        parte se completa a mano.
      </p>

      <div className="flex items-end gap-4 mb-6">
        <div>
          <label className="text-[11px] uppercase tracking-wide text-muted block">Fecha</label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="bg-bg border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>
        <button
          onClick={() => setFecha(hoyISO())}
          className="border hairline px-3 py-2 text-xs uppercase hover:bg-surface"
        >
          Hoy
        </button>
      </div>

      {error && <ErrorState message="No pudimos cargar el resumen de caja." />}
      {!error && resumen === null && <Loader />}

      {resumen && (
        <>
          <h2 className="text-xs uppercase tracking-wide text-muted mb-3">
            Registrado por el sistema (pedidos online)
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <div className="border hairline px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-muted">Pedidos</p>
              <p className="font-display text-xl mt-1">{resumen.pedidos}</p>
            </div>
            <div className="border hairline px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-muted">Mercado Pago</p>
              <p className="font-display text-xl mt-1">{formatPrice(resumen.total_mercado_pago)}</p>
            </div>
            <div className="border hairline px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-muted">Red de cobranza</p>
              <p className="font-display text-xl mt-1">{formatPrice(resumen.total_red_cobranza)}</p>
            </div>
            <div className="border hairline px-4 py-3 bg-surface">
              <p className="text-[11px] uppercase tracking-wide text-muted">Total sistema</p>
              <p className="font-display text-xl mt-1">{formatPrice(resumen.total_sistema)}</p>
            </div>
          </div>

          <h2 className="text-xs uppercase tracking-wide text-muted mb-3">Cierre de caja física</h2>
          <form onSubmit={guardarCierre} className="border hairline p-5 max-w-lg space-y-4 mb-10">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wide text-muted block">
                  Efectivo esperado
                </label>
                <input
                  type="number"
                  step="any"
                  value={esperado}
                  onChange={(e) => setEsperado(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-bg border hairline px-3 py-2 mt-1 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wide text-muted block">
                  Efectivo contado
                </label>
                <input
                  type="number"
                  step="any"
                  value={contado}
                  onChange={(e) => setContado(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-bg border hairline px-3 py-2 mt-1 text-sm"
                />
              </div>
            </div>

            {diferencia !== null && (
              <p className={`text-sm font-medium ${diferencia === 0 ? 'text-green-700' : 'text-accent'}`}>
                Diferencia: {diferencia > 0 ? '+' : ''}
                {formatPrice(diferencia)}
                {diferencia === 0 ? ' — cuadra perfecto' : diferencia > 0 ? ' de más' : ' de menos'}
              </p>
            )}

            <div>
              <label className="text-[11px] uppercase tracking-wide text-muted block">
                Observaciones
              </label>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={2}
                className="w-full bg-bg border hairline px-3 py-2 mt-1 text-sm"
                placeholder="Ej: faltaron $50, se dio vuelto de más, etc."
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                disabled={guardando}
                className="bg-primary text-bg text-xs uppercase tracking-wide px-4 py-2 disabled:opacity-50"
              >
                {guardando ? 'Guardando…' : 'Guardar cierre'}
              </button>
              {guardadoOk && <span className="text-xs text-green-700">Guardado ✓</span>}
            </div>
          </form>
        </>
      )}

      <h2 className="text-xs uppercase tracking-wide text-muted mb-3">Historial de cierres</h2>
      {historial === null && <Loader />}
      {historial && historial.length === 0 && <EmptyState title="Todavía no guardaste ningún cierre" />}
      {historial && historial.length > 0 && (
        <div className="overflow-x-auto border hairline">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3 text-right">Total sistema</th>
                <th className="px-4 py-3 text-right">Esperado</th>
                <th className="px-4 py-3 text-right">Contado</th>
                <th className="px-4 py-3 text-right">Diferencia</th>
                <th className="px-4 py-3">Observaciones</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {historial.map((c) => (
                <tr key={c.fecha}>
                  <td className="px-4 py-3">{new Date(c.fecha).toLocaleDateString('es-UY')}</td>
                  <td className="px-4 py-3 text-right">{formatPrice(c.total_sistema)}</td>
                  <td className="px-4 py-3 text-right">
                    {c.efectivo_esperado !== null ? formatPrice(c.efectivo_esperado) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {c.efectivo_contado !== null ? formatPrice(c.efectivo_contado) : '—'}
                  </td>
                  <td
                    className={`px-4 py-3 text-right ${
                      c.diferencia === 0 ? 'text-green-700' : c.diferencia ? 'text-accent' : ''
                    }`}
                  >
                    {c.diferencia !== null ? formatPrice(c.diferencia) : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{c.observaciones || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}