import { createContext, useContext, useState, useCallback } from 'react';
import { authApi, clientesApi } from '../api/resources';

const AuthContext = createContext(null);

// En tu verificarToken.js: payload.rol != 1 => no admin. O sea rol 1 = admin.
const ADMIN_ROL_ID = 1;


function decodeToken(token) {
  try {
    const payloadB64 = token.split('.')[1];
    const json = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const persistToken = async (t) => {
    const payload = decodeToken(t);
    localStorage.setItem('token', t);
    setToken(t);
    if (!payload) return null;

    let nombre = null;
    // El token no trae el nombre, solo cliente_id — lo buscamos aparte.
    // Si cliente_id es 0/null (cuentas viejas, registradas antes del fix
    // del backend) esto simplemente no encuentra nada y seguimos sin nombre.
    if (payload.cliente_id) {
      try {
        const clienteData = await clientesApi.get(payload.cliente_id);
        const cliente = Array.isArray(clienteData) ? clienteData[0] : clienteData;
        nombre = cliente?.nombre ?? null;
      } catch {
        nombre = null;
      }
    }

    const fullUser = { ...payload, nombre };
    localStorage.setItem('user', JSON.stringify(fullUser));
    setUser(fullUser);
    return fullUser;
  };

  const login = useCallback(async (email, password) => {
    // /login responde { token } directo, sin wrapper ni datos de usuario.
    const data = await authApi.login({ email, password });
    if (!data?.token) {
      throw new Error(typeof data === 'string' ? data : 'Usuario o contraseña incorrectos');
    }
    return persistToken(data.token);
  }, []);

  const register = useCallback(
    async ({ name, email, password, rol = 2 }) => {
      // /register responde { result: { userId } }, sin token. Logueamos
      // automáticamente después para no pedirle a la persona que lo haga dos veces.
      await authApi.register({ name, email, password, rol });
      return login(email, password);
    },
    [login]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const isTokenExpired = user?.exp ? Date.now() > user.exp : false;
  const isAdmin = user?.rol === ADMIN_ROL_ID && !isTokenExpired;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !isTokenExpired,
        isAdmin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}