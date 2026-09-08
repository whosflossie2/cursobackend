import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/productos', label: 'Productos' },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/clientes', label: 'Clientes' },
  { to: '/admin/ventas', label: 'Ventas' },
  { to: '/admin/entrada-mercaderia', label: 'Entrada de mercadería' },
];

export default function AdminLayout() {
  return (
    <div className="max-w-7xl mx-auto px-5 py-10 grid md:grid-cols-[200px_1fr] gap-10">
      <aside>
        <h2 className="font-display text-xl mb-6">Panel admin</h2>
        <nav className="flex md:flex-col gap-2 flex-wrap text-sm">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `px-3 py-2 border hairline ${isActive ? 'bg-ink text-bg' : 'hover:bg-surface'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
