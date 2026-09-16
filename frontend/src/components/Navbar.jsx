import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { categoriasApi, navItemsApi } from '../api/resources';

// "Buenos días" antes de las 12, "Buenas tardes" hasta las 19, después
// "Buenas noches". Así en vez de mostrarle a cualquiera cuántos clientes
// tenemos ("Cliente #47"), saludamos por su nombre sin exponer ese dato.
function saludoSegunHora() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function Navbar() {
  const [categorias, setCategorias] = useState([]);
  const [navItems, setNavItems] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  // Si le da click a "Iniciar sesión" estando en cualquier página (no solo
  // cuando lo redirige una ruta protegida), que vuelva ahí mismo después.
  const loginUrl = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > prevCount.current) {
      setBump(true);
      const timeout = setTimeout(() => setBump(false), 500);
      prevCount.current = count;
      return () => clearTimeout(timeout);
    }
    prevCount.current = count;
  }, [count]);

  useEffect(() => {
    categoriasApi
      .list()
      .then((data) => setCategorias(Array.isArray(data) ? data : data?.categorias ?? []))
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    navItemsApi
      .list()
      .then((data) => setNavItems(Array.isArray(data) ? data : []))
      .catch(() => setNavItems([]));
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur border-b hairline">
      <div className="max-w-7xl mx-auto px-5">
        <div className="flex items-center justify-between h-16 gap-6">
          <div className="flex items-center gap-8">
            <button
              className="md:hidden text-sm tracking-wide"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Abrir menú"
            >
              ☰
            </button>

            <Link to="/" className="text-left leading-none">
              <span className="font-display text-2xl tracking-wide block leading-none">TERRA</span>
              <span className="hidden sm:block text-[9px] uppercase tracking-[0.2em] text-muted mt-0.5">
                Cafés de origen
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-[13px] tracking-wide uppercase">
              <Link to="/catalogo" className="link-underline">
                Ver todo
              </Link>
              {categorias.map((c) => (
                <Link key={c.id} to={`/catalogo?categoria=${c.id}`} className="link-underline">
                  {c.nombre}
                </Link>
              ))}
              {navItems.map((n) => (
                <Link key={n.id} to={n.url} className="link-underline">
                  {n.nombre}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-5 text-sm">
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-4">
                <span className="text-muted text-xs">
                  {isAdmin ? 'Cuenta admin' : `${saludoSegunHora()}, ${user?.nombre || 'bienvenido/a'}`}
                </span>
                {isAdmin && (
                  <Link to="/admin" className="link-underline">
                    Admin
                  </Link>
                )}
                {!isAdmin && user?.cliente_id && (
                  <Link
                    to="/mi-cuenta"
                    className="border border-ink/30 rounded-full px-4 py-1.5 text-[11px] uppercase tracking-widest hover:border-ink hover:bg-ink hover:text-bg transition"
                  >
                    Mi cuenta
                  </Link>
                )}
                <button onClick={() => { logout(); navigate('/'); }} className="link-underline text-xs">
                  Salir
                </button>
              </div>
            ) : (
              <Link
                to={loginUrl}
                className="hidden sm:inline-block border border-ink/30 rounded-full px-4 py-1.5 text-[11px] uppercase tracking-widest hover:border-ink hover:bg-ink hover:text-bg transition"
              >
                Iniciar sesión
              </Link>
            )}

            <Link to="/carrito" className="relative flex items-center justify-center w-8 h-8">
              <span aria-hidden className={`inline-block text-lg ${bump ? 'animate-cart-bump' : ''}`}>
                🛍
              </span>
              <span className="sr-only">Carrito</span>
              {count > 0 && (
                <span
                  className={`absolute -top-1 -right-1 bg-accent text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center ${
                    bump ? 'animate-pop-in' : ''
                  }`}
                >
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav className="md:hidden border-t hairline px-5 py-4 flex flex-col gap-3 text-sm uppercase tracking-wide">
          <Link to="/catalogo" onClick={() => setMenuOpen(false)}>
            Ver todo
          </Link>
          {categorias.map((c) => (
            <Link key={c.id} to={`/catalogo?categoria=${c.id}`} onClick={() => setMenuOpen(false)}>
              {c.nombre}
            </Link>
          ))}
          {navItems.map((n) => (
            <Link key={n.id} to={n.url} onClick={() => setMenuOpen(false)}>
              {n.nombre}
            </Link>
          ))}
          <div className="h-px bg-line my-1" />
          {isAuthenticated ? (
            <>
              <span className="text-muted text-xs">
                {isAdmin ? 'Cuenta admin' : `${saludoSegunHora()}, ${user?.nombre || 'bienvenido/a'}`}
              </span>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMenuOpen(false)}>
                  Admin
                </Link>
              )}
              {!isAdmin && user?.cliente_id && (
                <Link to="/mi-cuenta" onClick={() => setMenuOpen(false)}>
                  Mi cuenta
                </Link>
              )}
              <button
                className="text-left"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                  navigate('/');
                }}
              >
                Salir
              </button>
            </>
          ) : (
            <Link to={loginUrl} onClick={() => setMenuOpen(false)}>
              Iniciar sesión
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}