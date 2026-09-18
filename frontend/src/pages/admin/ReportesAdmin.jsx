import { useEffect, useState } from 'react';
import { reportesApi } from '../../api/resources';
import { formatPrice, formatPedidoId } from '../../utils/format';
import { Loader, EmptyState, ErrorState } from '../../components/State';

const ESTADOS = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado'];

// Devuelve "YYYY-MM-DD" (lo que espera <input type="date"> y el backend).
function aISO(fecha) {
  const aaaa = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${aaaa}-${mm}-${dd}`;
}

// Primer y último día del mes al que pertenece "fecha".
function rangoDelMes(fecha) {
  const primero = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
  const ultimo = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
  return { desde: aISO(primero), hasta: aISO(ultimo) };
}

function Tarjeta({ label, valor }) {
  return (
    <div className="border hairline px-4 py-3">
      <p className="text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <p className="font-display text-xl mt-1">{valor}</p>
    </div>
  );
}

export default function ReportesAdmin() {
  const hoy = new Date();
  const inicial = rangoDelMes(hoy);

  const [pestana, setPestana] = useState('ventas'); // 'ventas' | 'proveedor'
  const [desde, setDesde] = useState(inicial.desde);
  const [hasta, setHasta] = useState(inicial.hasta);
  const [estado, setEstado] = useState('');

  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [descargando, setDescargando] = useState(null); // 'csv' | 'pdf'

  const [proveedores, setProveedores] = useState([]);
  const [proveedor, setProveedor] = useState('');
  const [datosProveedor, setDatosProveedor] = useState(null);
  const [errorProveedor, setErrorProveedor] = useState(null);

  // Filtros que se mandan al backend (omitimos "estado" si está vacío,
  // para que el backend lo interprete como "todos").
  const filtros = estado ? { desde, hasta, estado } : { desde, hasta };

  // ---- Reporte de ventas del período ----
  useEffect(() => {
    if (pestana !== 'ventas') return;
    setDatos(null);
    setError(null);
    reportesApi
      .ventas(filtros)
      .then((data) => setDatos(data))
      .catch(() => setError(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pestana, desde, hasta, estado]);

  // ---- Lista de distribuidores ----
  useEffect(() => {
    reportesApi
      .proveedores()
      .then((data) => {
        const lista = Array.isArray(data) ? data : [];
        setProveedores(lista);
        if (lista.length > 0) setProveedor((actual) => actual || lista[0].proveedor);
      })
      .catch(() => setProveedores([]));
  }, []);

  // ---- Reporte de un distribuidor ----
  useEffect(() => {
    if (pestana !== 'proveedor' || !proveedor) return;
    setDatosProveedor(null);
    setErrorProveedor(null);
    reportesApi
      .porProveedor({ proveedor, desde, hasta })
      .then((data) => setDatosProveedor(data))
      .catch(() => setErrorProveedor(true));
  }, [pestana, proveedor, desde, hasta]);

  const exportar = async (formato) => {
    setDescargando(formato);
    try {
      if (pestana === 'ventas') {
        await reportesApi.exportarVentas(filtros, formato);
      } else {
        await reportesApi.exportarProveedor({ proveedor, desde, hasta }, formato);
      }
    } catch {
      alert('No pudimos generar el archivo. Probá de nuevo.');
    } finally {
      setDescargando(null);
    }
  };

  const aplicarMes = (desplazamiento) => {
    const base = new Date(hoy.getFullYear(), hoy.getMonth() + desplazamiento, 1);
    const rango = rangoDelMes(base);
    setDesde(rango.desde);
    setHasta(rango.hasta);
  };

  const resumen = datos?.resumen;
  const hayProveedores = proveedores.length > 0;

  return (
    <div>
      <h1 className="font-display text-2xl mb-6">Reportes</h1>

      {/* Pestañas */}
      <div className="flex gap-2 mb-6 text-xs uppercase tracking-wide">
        <button
          onClick={() => setPestana('ventas')}
          className={`px-4 py-2 border hairline ${pestana === 'ventas' ? 'bg-ink text-bg' : 'hover:bg-surface'}`}
        >
          Ventas del período
        </button>
        <button
          onClick={() => setPestana('proveedor')}
          className={`px-4 py-2 border hairline ${pestana === 'proveedor' ? 'bg-ink text-bg' : 'hover:bg-surface'}`}
        >
          Por distribuidor
        </button>
      </div>

      {/* Filtros */}
      <div className="border hairline p-4 mb-6 flex flex-wrap gap-4 items-end">
        <div>
          <label className="text-[11px] uppercase tracking-wide text-muted block">Desde</label>
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="bg-bg border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-wide text-muted block">Hasta</label>
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="bg-bg border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>

        {pestana === 'ventas' && (
          <div>
            <label className="text-[11px] uppercase tracking-wide text-muted block">Estado</label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="bg-bg border hairline px-3 py-2 mt-1 text-sm"
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
        )}

        {pestana === 'proveedor' && (
          <div>
            <label className="text-[11px] uppercase tracking-wide text-muted block">Distribuidor</label>
            <select
              value={proveedor}
              onChange={(e) => setProveedor(e.target.value)}
              disabled={!hayProveedores}
              className="bg-bg border hairline px-3 py-2 mt-1 text-sm min-w-[200px] disabled:opacity-50"
            >
              {!hayProveedores && <option value="">Sin distribuidores cargados</option>}
              {proveedores.map((p) => (
                <option key={p.proveedor} value={p.proveedor}>
                  {p.proveedor}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={() => aplicarMes(0)} className="border hairline px-3 py-2 text-xs uppercase hover:bg-surface">
            Este mes
          </button>
          <button onClick={() => aplicarMes(-1)} className="border hairline px-3 py-2 text-xs uppercase hover:bg-surface">
            Mes pasado
          </button>
        </div>

        <div className="flex gap-2 ml-auto">
          <button
            onClick={() => exportar('xlsx')}
            disabled={descargando !== null || (pestana === 'proveedor' && !proveedor)}
            className="bg-primary text-bg px-4 py-2 text-xs uppercase tracking-wide disabled:opacity-50"
          >
            {descargando === 'xlsx' ? 'Generando…' : 'Exportar Excel'}
          </button>
          <button
            onClick={() => exportar('pdf')}
            disabled={descargando !== null || (pestana === 'proveedor' && !proveedor)}
            className="border hairline px-4 py-2 text-xs uppercase tracking-wide disabled:opacity-50 hover:bg-surface"
          >
            {descargando === 'pdf' ? 'Generando…' : 'Exportar PDF'}
          </button>
        </div>
      </div>

      {/* ---------------- Pestaña: ventas del período ---------------- */}
      {pestana === 'ventas' && (
        <>
          {error && <ErrorState message="No pudimos cargar el reporte de ventas." />}
          {!error && datos === null && <Loader />}

          {resumen && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <Tarjeta label="Pedidos" valor={resumen.cantidad_pedidos_validos} />
              <Tarjeta label="Artículos vendidos" valor={resumen.articulos} />
              <Tarjeta label="Facturado" valor={formatPrice(resumen.total)} />
              <Tarjeta label="Ticket promedio" valor={formatPrice(resumen.ticket_promedio)} />
              <Tarjeta label="Subtotal productos" valor={formatPrice(resumen.subtotal)} />
              <Tarjeta label="Envíos cobrados" valor={formatPrice(resumen.envios)} />
            </div>
          )}

          {datos && datos.ventas.length === 0 && (
            <EmptyState title="No hay ventas en este período" hint="Probá con otro rango de fechas." />
          )}

          {datos && datos.ventas.length > 0 && (
            <>
              <h2 className="font-display text-lg mb-3">Pedidos</h2>
              <div className="overflow-x-auto border hairline mb-8">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                      <th className="px-4 py-3">Número</th>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Artículos</th>
                      <th className="px-4 py-3 text-right">Envío</th>
                      <th className="px-4 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {datos.ventas.map((v) => (
                      <tr key={v.id}>
                        <td className="px-4 py-3">{formatPedidoId(v.id)}</td>
                        <td className="px-4 py-3">
                          {v.fecha ? new Date(v.fecha).toLocaleDateString('es-UY') : '—'}
                        </td>
                        <td className="px-4 py-3">{v.cliente}</td>
                        <td className="px-4 py-3 text-xs uppercase">{v.estado}</td>
                        <td className="px-4 py-3 text-right">{v.articulos}</td>
                        <td className="px-4 py-3 text-right">{formatPrice(v.costo_envio)}</td>
                        <td className="px-4 py-3 text-right">{formatPrice(v.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 className="font-display text-lg mb-3">Productos más vendidos</h2>
              <div className="overflow-x-auto border hairline">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                      <th className="px-4 py-3">Producto</th>
                      <th className="px-4 py-3 text-right">Unidades</th>
                      <th className="px-4 py-3 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {datos.productos.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3">{p.nombre}</td>
                        <td className="px-4 py-3 text-right">{p.cantidad}</td>
                        <td className="px-4 py-3 text-right">{formatPrice(p.importe)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      {/* ---------------- Pestaña: por distribuidor ---------------- */}
      {pestana === 'proveedor' && (
        <>
          {!hayProveedores && (
            <EmptyState
              title="Todavía no hay distribuidores"
              hint="Cargá el campo “Distribuidor” en Entrada de mercadería para poder usar este reporte."
            />
          )}

          {hayProveedores && errorProveedor && <ErrorState message="No pudimos cargar el reporte." />}
          {hayProveedores && !errorProveedor && datosProveedor === null && <Loader />}

          {datosProveedor && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <Tarjeta label="Productos" valor={datosProveedor.resumen.productos} />
                <Tarjeta label="Ingresado (histórico)" valor={datosProveedor.resumen.unidades_ingresadas} />
                <Tarjeta label="Vendido en el período" valor={datosProveedor.resumen.unidades_vendidas} />
                <Tarjeta label="Importe vendido" valor={formatPrice(datosProveedor.resumen.importe_vendido)} />
              </div>

              {datosProveedor.productos.length === 0 ? (
                <EmptyState title="Este distribuidor no tiene productos cargados" />
              ) : (
                <div className="overflow-x-auto border hairline">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                        <th className="px-4 py-3">Producto</th>
                        <th className="px-4 py-3 text-right">Ingresado</th>
                        <th className="px-4 py-3 text-right">Vendido</th>
                        <th className="px-4 py-3 text-right">Stock</th>
                        <th className="px-4 py-3 text-right">Costo prom.</th>
                        <th className="px-4 py-3 text-right">Importe vendido</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y hairline">
                      {datosProveedor.productos.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3">{p.nombre}</td>
                          <td className="px-4 py-3 text-right">{p.ingresado}</td>
                          <td className="px-4 py-3 text-right">{p.vendido}</td>
                          <td className="px-4 py-3 text-right">{p.stock}</td>
                          <td className="px-4 py-3 text-right">{formatPrice(p.costo_promedio)}</td>
                          <td className="px-4 py-3 text-right">{formatPrice(p.importe)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}