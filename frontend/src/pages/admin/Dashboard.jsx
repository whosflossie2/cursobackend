import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productosApi, categoriasApi, clientesApi, ventasApi } from '../../api/resources';

function StatCard({ label, value, to }) {
  return (
    <Link to={to} className="block border hairline p-6 bg-surface hover:bg-bg transition">
      <p className="text-xs uppercase tracking-wide text-muted mb-2">{label}</p>
      <p className="font-display text-3xl">{value ?? '—'}</p>
    </Link>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    const asList = (data) => (Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray) ?? []);
    Promise.allSettled([
      productosApi.list(),
      categoriasApi.list(),
      clientesApi.list(),
      ventasApi.list(),
    ]).then(([productos, categorias, clientes, ventas]) => {
      setStats({
        productos: productos.status === 'fulfilled' ? asList(productos.value).length : null,
        categorias: categorias.status === 'fulfilled' ? asList(categorias.value).length : null,
        clientes: clientes.status === 'fulfilled' ? asList(clientes.value).length : null,
        ventas: ventas.status === 'fulfilled' ? asList(ventas.value).length : null,
      });
    });
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl mb-8">Resumen</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Productos" value={stats.productos} to="/admin/productos" />
        <StatCard label="Categorías" value={stats.categorias} to="/admin/categorias" />
        <StatCard label="Clientes" value={stats.clientes} to="/admin/clientes" />
        <StatCard label="Ventas" value={stats.ventas} to="/admin/ventas" />
      </div>
    </div>
  );
}
