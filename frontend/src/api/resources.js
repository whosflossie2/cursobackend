import client from './client';


// ---------- Productos ----------
export const productosApi = {
  list: () => client.get('/productos').then((r) => r.data),
  get: (id) => client.get(`/productos/${id}`).then((r) => r.data),
  create: (data) => client.post('/productos', data).then((r) => r.data),
  update: (id, data) => client.put('/productos', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/productos', { data: { id } }).then((r) => r.data),
};

// ---------- Categorías ----------
export const categoriasApi = {
  list: () => client.get('/categorias').then((r) => r.data),
  get: (id) => client.get(`/categorias/${id}`).then((r) => r.data),
  create: (data) => client.post('/categorias', data).then((r) => r.data),
  update: (id, data) => client.put('/categorias', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/categorias', { data: { id } }).then((r) => r.data),
};

// ---------- Clientes ----------
export const clientesApi = {
  list: () => client.get('/clientes').then((r) => r.data),
  get: (id) => client.get(`/cliente/${id}`).then((r) => r.data),
  create: (data) => client.post('/clientes', data).then((r) => r.data),
  update: (id, data) => client.put('/cliente', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/cliente', { data: { id } }).then((r) => r.data),
};

// ---------- Ventas ----------
export const ventasApi = {
  list: () => client.get('/ventas').then((r) => r.data),
  get: (id) => client.get(`/ventas/${id}`).then((r) => r.data),
  create: (data) => client.post('/ventas', data).then((r) => r.data),
  update: (id, data) => client.put('/ventas', { ...data, id }).then((r) => r.data),
  updateEstado: (id, estado) => client.put('/ventas/estado', { id, estado }).then((r) => r.data),
  remove: (id) => client.delete('/ventas', { data: { id } }).then((r) => r.data),
  misPedidos: () => client.get('/mis-pedidos').then((r) => r.data),
  miPedido: (id) => client.get(`/mis-pedidos/${id}`).then((r) => r.data),
};

// ---------- Detalles de venta ----------
export const detallesVentasApi = {
  list: () => client.get('/detallesVentas').then((r) => r.data),
  get: (id) => client.get(`/detallesVentas/${id}`).then((r) => r.data),
  create: (data) => client.post('/detallesVentas', data).then((r) => r.data),
  update: (id, data) => client.put('/detallesVentas', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/detallesVentas', { data: { id } }).then((r) => r.data),
};

// ---------- Entrada de mercadería ----------
export const entradaMercaderiaApi = {
  list: () => client.get('/entradaMercaderia').then((r) => r.data),
  get: (id) => client.get(`/entradaMercaderia/${id}`).then((r) => r.data),
  create: (data) => client.post('/entradaMercaderia', data).then((r) => r.data),
  update: (id, data) => client.put('/entradaMercaderia', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/entradaMercaderia', { data: { id } }).then((r) => r.data),
};

// ---------- Países ----------
export const paisesApi = {
  list: () => client.get('/paises').then((r) => r.data),
};

// ---------- Imágenes de productos ----------
export const productosImagenesApi = {
  list: (productoId) => client.get(`/productos/${productoId}/imagenes`).then((r) => r.data),
  upload: (productoId, files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('imagenes', file));
    return client
      .post(`/productos/${productoId}/imagenes`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  remove: (id) => client.delete('/productosImagenes', { data: { id } }).then((r) => r.data),
};

// ---------- Newsletter (club) ----------
export const newsletterApi = {
  suscribirse: (email) => client.post('/newsletter', { email }).then((r) => r.data),
};

// ---------- Auth ----------
export const authApi = {
  login: (credentials) => client.post('/login', credentials).then((r) => r.data),
  register: (data) => client.post('/register', data).then((r) => r.data),
  solicitarRecuperacion: (email) => client.post('/recuperar-password', { email }).then((r) => r.data),
  restablecerPassword: (token, password) =>
    client.post('/restablecer-password', { token, password }).then((r) => r.data),
};

// ---------- Planes de suscripción ----------
// GET /planes-suscripcion (público, solo activos)
// GET /planes-suscripcion/todos (admin, incluye inactivos)
// GET /planes-suscripcion/:id (público)
// POST/PUT/DELETE (admin). DELETE hace baja lógica (activo = 0), no borra la fila.
export const planesSuscripcionApi = {
  list: () => client.get('/planes-suscripcion').then((r) => r.data),
  listTodos: () => client.get('/planes-suscripcion/todos').then((r) => r.data),
  get: (id) => client.get(`/planes-suscripcion/${id}`).then((r) => r.data),
  create: (data) => client.post('/planes-suscripcion', data).then((r) => r.data),
  update: (id, data) => client.put('/planes-suscripcion', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/planes-suscripcion', { data: { id } }).then((r) => r.data),
};

// ---------- Items de navbar (genérico) ----------
// GET /nav-items (público, solo activos, ordenados)
// GET /nav-items/todos (admin, incluye inactivos)
// POST/PUT/DELETE (admin)
export const navItemsApi = {
  list: () => client.get('/nav-items').then((r) => r.data),
  listTodos: () => client.get('/nav-items/todos').then((r) => r.data),
  create: (data) => client.post('/nav-items', data).then((r) => r.data),
  update: (id, data) => client.put('/nav-items', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/nav-items', { data: { id } }).then((r) => r.data),
};

// ---------- Suscripciones ----------
// POST /suscripciones (requiere estar logueado, el cliente_id sale del token)
// GET /mis-suscripciones y /mis-suscripciones/:id (cliente logueado)
// PUT /mis-suscripciones/estado body: { id, estado } -> pausar/reactivar/cancelar la propia
// GET /suscripciones y DELETE /suscripciones (admin)
export const suscripcionesApi = {
  create: (data) => client.post('/suscripciones', data).then((r) => r.data),
  misSuscripciones: () => client.get('/mis-suscripciones').then((r) => r.data),
  miSuscripcion: (id) => client.get(`/mis-suscripciones/${id}`).then((r) => r.data),
  updateEstado: (id, estado) => client.put('/mis-suscripciones/estado', { id, estado }).then((r) => r.data),
  list: () => client.get('/suscripciones').then((r) => r.data),
  remove: (id) => client.delete('/suscripciones', { data: { id } }).then((r) => r.data),
};