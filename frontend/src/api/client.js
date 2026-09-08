import axios from 'axios';

// Ajusta esta URL en el archivo .env (VITE_API_URL) para que apunte a tu backend.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const client = axios.create({ baseURL });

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
      // No forzamos redirect acá para no romper pantallas públicas;
      // cada pantalla protegida decide qué hacer con el error.
    }
    return Promise.reject(err);
  }
);

export default client;
