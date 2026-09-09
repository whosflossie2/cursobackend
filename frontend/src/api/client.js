import axios from 'axios';

// Ajusta esta URL en el archivo .env (VITE_API_URL) para que apunte a tu backend.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const client = axios.create({ baseURL });

export { baseURL };

// Adjunta el token (guardado por AuthContext) a cada request saliente.
// OJO: tu middleware verificarToken.js lee req.headers.authorization como el
// token "crudo" (jwt.verify(token, secret)) — NO espera el prefijo "Bearer ".
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

// Si el backend responde 401/403, limpiamos la sesión local.
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      // El token venció o no es válido: si había una sesión guardada, la
      // limpiamos y mandamos al login con un aviso, en vez de dejar que
      // cada pantalla muestre un "no pudimos cargar los datos" genérico
      // que no explica que en realidad fue la sesión la que expiró.
      const habiaSesion = !!localStorage.getItem('token');
      if (habiaSesion) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login?sesion=expirada';
        }
      }
    }
    return Promise.reject(err);
  }
);

export default client;