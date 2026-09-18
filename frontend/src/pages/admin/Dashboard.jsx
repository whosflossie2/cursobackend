import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productosApi, clientesApi, ventasApi } from '../../api/resources';
import { formatPrice, formatPedidoId } from '../../utils/format';
import { Loader, ErrorState } from '../../components/State';

// A partir de cuántas unidades en stock avisamos "bajo stock". Si querés
// otro número, tocá solo esta constante.
const UMBRAL_STOCK_BAJO = 5;

const NOMBRES_MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const COLOR_ESTADO = {
  pendiente: 'bg-yellow-500/20 text-yellow-700',
  pagado: 'bg-blue-500/20 text-blue-700',
  preparando: 'bg-purple-500/20 text-purple-700',
  enviado: 'bg-indigo-500/20 text-indigo-700',
  entregado: 'bg-green-500/20 text-green-700',
  cancelado: 'bg-red-500/20 text-red-700',
};

function StatCard({ label, value, caption, to, warn }) {
  const contenido = (
    <div className={`h-full flex flex-col border hairline p-6 bg-surface hover:bg-bg transition ${warn ? 'border-accent' : ''}`}>
      <p className="text-xs uppercase tracking-wide text-muted mb-2">{label}</p>
      <p className={`font-display text-3xl ${warn ? 'text-accent' : ''}`}>{value ?? '—'}</p>
      {/* Renderizamos siempre esta línea (aunque no haya caption) para que
          todas las tarjetas de la fila terminen con la misma altura. */}
      <p className="text-xs text-muted mt-1">{caption || '\u00A0'}</p>
    </div>
  );
  return to ? <Link to={to} className="block h-full">{contenido}</Link> : contenido;
}

// Últimos n meses (incluye el actual), del más viejo al más nuevo.
function ultimosMeses(n) {
  const ahora = new Date();
  const meses = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    meses.push({ mes: d.getMonth(), anio: d.getFullYear() });
  }
  return meses;
}

function GraficoVentasPorMes({ datos }) {
  const max = Math.max(1, ...datos.map((d) => d.total));
  const alturaMax = 160;
  const anchoBarra = 56;
  const gap = 28;
  const anchoSvg = datos.length * (anchoBarra + gap);

  return (
    <div className="border hairline bg-surface p-6">
      <h2 className="font-display text-lg mb-6">Ventas por mes</h2>
      <svg viewBox={`0 0 ${anchoSvg} ${alturaMax + 36}`} className="w-full h-64" preserveAspectRatio="xMidYMid meet">
        {datos.map((d, i) => {
          const alturaBarra = d.total > 0 ? Math.max(4, (d.total / max) * alturaMax) : 0;
          const x = i * (anchoBarra + gap) + gap / 2;
          const y = alturaMax - alturaBarra;
          return (
            <g key={`${d.label}-${i}`}>
              <title>{`${d.label}: ${formatPrice(d.total)}`}</title>
              <rect x={x} y={alturaMax} width={anchoBarra} height={1} className="fill-line" />
              <rect
                x={x}
                y={y}
                width={anchoBarra}
                height={alturaBarra}
                rx="2"
                className="fill-primary"
              />
              <text
                x={x + anchoBarra / 2}
                y={y - 8}
                textAnchor="middle"
                className="fill-ink"
                fontSize="11"
              >
                {d.total > 0 ? formatPrice(d.total) : ''}
              </text>
              <text
                x={x + anchoBarra / 2}
                y={alturaMax + 20}
                textAnchor="middle"
                className="fill-muted uppercase"
                fontSize="11"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Dashboard() {
  const [productos, setProductos] = useState(null);
  const [clientes, setClientes] = useState(null);
  const [ventas, setVentas] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const asList = (data) => (Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray) ?? []);
    Promise.allSettled([productosApi.list(), clientesApi.list(), ventasApi.list()]).then(
      ([productosRes, clientesRes, ventasRes]) => {
        if (productosRes.status === 'fulfilled') setProductos(asList(productosRes.value));
        if (clientesRes.status === 'fulfilled') setClientes(asList(clientesRes.value));
        if (ventasRes.status === 'fulfilled') setVentas(asList(ventasRes.value));
        if ([productosRes, clientesRes, ventasRes].every((r) => r.status === 'rejected')) setError(true);
      }
    );
  }, []);

  const cargando = productos === null && clientes === null && ventas === null && !error;

  const ahora = new Date();
  const esDelMesActual = (fecha) => {
    if (!fecha) return false;
    const f = new Date(fecha);
    return f.getMonth() === ahora.getMonth() && f.getFullYear() === ahora.getFullYear();
  };

  const ventasDelMes = ventas ? ventas.filter((v) => esDelMesActual(v.fecha)) : [];
  const totalVentasMes = ventasDelMes.reduce((acc, v) => acc + Number(v.total ?? 0), 0);
  // "Bajo stock": todavía queda algo, pero poco (0 < stock <= umbral).
  const productosBajoStock = productos
    ? productos.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= UMBRAL_STOCK_BAJO)
    : [];

  // "Sin stock": ya no queda nada (stock en 0 o menos).
  const productosSinStock = productos
    ? productos.filter((p) => Number(p.stock) <= 0)
    : [];

  const ventasRecientes = ventas
    ? [...ventas]
        .sort((a, b) => {
          const fa = a.fecha ? new Date(a.fecha).getTime() : a.id;
          const fb = b.fecha ? new Date(b.fecha).getTime() : b.id;
          return fb - fa;
        })
        .slice(0, 5)
    : [];

  const datosGrafico = ventas
    ? ultimosMeses(6).map(({ mes, anio }) => ({
        label: NOMBRES_MES[mes],
        total: ventas
          .filter((v) => {
            if (!v.fecha) return false;
            const f = new Date(v.fecha);
            return f.getMonth() === mes && f.getFullYear() === anio;
          })
          .reduce((acc, v) => acc + Number(v.total ?? 0), 0),
      }))
    : [];

  return (
    <div>
      <h1 className="font-display text-2xl mb-8">Dashboard</h1>

      {error && <ErrorState message="No pudimos cargar los datos del panel." />}
      {cargando && <Loader />}

      {!error && !cargando && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
            <StatCard label="Ventas" value={formatPrice(totalVentasMes)} caption="este mes" to="/admin/ventas" />
            <StatCard label="Pedidos" value={ventasDelMes.length} caption="este mes" to="/admin/ventas" />
            <StatCard label="Clientes" value={clientes?.length} caption="total" to="/admin/clientes" />
            <StatCard label="Productos" value={productos?.length} caption="total" to="/admin/productos" />
            <StatCard
              label="Bajo stock"
              value={productosBajoStock.length}
              caption="productos"
              to="/admin/productos"
              warn={productosBajoStock.length > 0}
            />
            <StatCard
              label="Sin stock"
              value={productosSinStock.length}
              caption="productos"
              to="/admin/productos"
              warn={productosSinStock.length > 0}
            />
          </div>

          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
            <div className="border hairline bg-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg">Ventas recientes</h2>
                <Link to="/admin/ventas" className="text-xs uppercase tracking-wide link-underline">
                  Ver todas
                </Link>
              </div>

              {ventasRecientes.length === 0 && <p className="text-sm text-muted">Todavía no hay ventas.</p>}

              {ventasRecientes.length > 0 && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-muted">
                      <th className="py-2 pr-3">Número</th>
                      <th className="py-2 pr-3">Cliente</th>
                      <th className="py-2 pr-3">Total</th>
                      <th className="py-2">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {ventasRecientes.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3 pr-3">
                          <Link to={`/admin/ventas/${v.id}`} className="link-underline">
                            {formatPedidoId(v.id)}
                          </Link>
                        </td>
                        <td className="py-3 pr-3">
                          {v.nombre_cliente ? `${v.nombre_cliente} ${v.apellido_cliente ?? ''}`.trim() : '—'}
                        </td>
                        <td className="py-3 pr-3">{formatPrice(v.total)}</td>
                        <td className="py-3">
                          <span
                            className={`text-xs px-2 py-1 rounded uppercase ${COLOR_ESTADO[v.estado] ?? 'bg-line text-ink'}`}
                          >
                            {v.estado ?? 'pendiente'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <GraficoVentasPorMes datos={datosGrafico} />
          </div>

          {productosSinStock.length > 0 && (
            <div className="border hairline bg-surface p-6 mt-6">
              <h2 className="font-display text-lg mb-4">Productos sin stock</h2>
              <ul className="text-sm divide-y hairline">
                {productosSinStock.map((p) => (
                  <li key={p.id} className="py-2 flex items-center justify-between">
                    <span>{p.nombre}</span>
                    <span className="text-accent text-xs uppercase tracking-wide">Sin stock</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {productosBajoStock.length > 0 && (
            <div className="border hairline bg-surface p-6 mt-6">
              <h2 className="font-display text-lg mb-4">Productos con bajo stock</h2>
              <ul className="text-sm divide-y hairline">
                {productosBajoStock.map((p) => (
                  <li key={p.id} className="py-2 flex items-center justify-between">
                    <span>{p.nombre}</span>
                    <span className="text-accent text-xs uppercase tracking-wide">{p.stock} unidades</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}