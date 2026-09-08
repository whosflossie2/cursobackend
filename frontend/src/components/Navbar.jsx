import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { categoriasApi } from '../api/resources';

export default function Navbar() {
  const [categorias, setCategorias] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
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

  return (
    <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur border-b hairline">
      <div className="max-w-7xl mx-auto px-5">
        <div className="flex items-center justify-between h-16">
          <button
            className="md:hidden text-sm tracking-wide"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Abrir menú"
          >
            ☰
          </button>

          <Link
            to="/"
            className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0 text-center"
          >
            <span className="font-display text-2xl tracking-wide block leading-none">TERRA</span>
            <span className="block text-[9px] uppercase tracking-[0.2em] text-muted mt-0.5">
              Cafés de origen
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] tracking-wide uppercase">
            <Link to="/catalogo" className="link-underline">
              Ver todo
            </Link>
            {categorias.slice(0, 5).map((c) => (
              <Link key={c.id} to={`/catalogo?categoria=${c.id}`} className="link-underline">
                {c.nombre}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4 text-sm">
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-3">
                <span className="text-muted text-xs">
                  {isAdmin ? 'Cuenta admin' : `Cliente #${user?.cliente_id ?? user?.id ?? ''}`}
                </span>
                {isAdmin && (
                  <Link to="/admin" className="link-underline">
                    Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="link-underline"
                >
                  Salir
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden sm:inline link-underline">
                Iniciar sesión
              </Link>
            )}
            <Link to="/carrito" className="relative">
              <span aria-hidden className={`inline-block ${bump ? 'animate-cart-bump' : ''}`}>
                🛍
              </span>
              <span className="sr-only">Carrito</span>
              {count > 0 && (
                <span
                  className={`absolute -top-2 -right-2 bg-accent text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center ${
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
          <div className="h-px bg-line my-1" />
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMenuOpen(false)}>
                  Admin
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
            <Link to="/login" onClick={() => setMenuOpen(false)}>
              Iniciar sesión
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}