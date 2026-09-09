import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Arma la URL a la que hay que volver después de loguearse (la página que
// se estaba pidiendo, con su categoría/orden/lo que sea en el ?query).
function useNextLoginUrl() {
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);
  return `/login?next=${next}`;
}

export function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const loginUrl = useNextLoginUrl();
  if (!isAuthenticated) return <Navigate to={loginUrl} replace />;
  return children;
}

export function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const loginUrl = useNextLoginUrl();
  if (!isAuthenticated) return <Navigate to={loginUrl} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}