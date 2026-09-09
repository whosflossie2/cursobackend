import client from './client';

/**
 * Estas funciones están calcadas de lo que vi en tu zip
 * (controllers/ + services/). Documento las particularidades de cada una
 * porque no todas siguen el mismo patrón REST estándar.
 */

// ---------- Productos ----------
// GET /productos, GET /productos/:id, POST /productos (admin),
// PUT /productos (body incluye id), DELETE /productos (body incluye id)
// postProductos espera: nombre, precio, stock, categoria_id, pais_id
export const productosApi = {
  list: () => client.get('/productos').then((r) => r.data),
  get: (id) => client.get(`/productos/${id}`).then((r) => r.data),
  create: (data) => client.post('/productos', data).then((r) => r.data),
  update: (id, data) => client.put('/productos', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/productos', { data: { id } }).then((r) => r.data),
};

// ---------- Categorías ----------
// GET /categorias, GET /categorias/:id, POST/PUT/DELETE /categorias (admin)
export const categoriasApi = {
  list: () => client.get('/categorias').then((r) => r.data),
  get: (id) => client.get(`/categorias/${id}`).then((r) => r.data),
  create: (data) => client.post('/categorias', data).then((r) => r.data),
  update: (id, data) => client.put('/categorias', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/categorias', { data: { id } }).then((r) => r.data),
};

// ---------- Clientes ----------
// GET /clientes (admin) y GET /cliente/:id (singular, solo el propio cliente)
// POST /clientes (admin). PUT /cliente y DELETE /cliente (singular, body con id)
// postClientes espera: nombre, email, direccion, telefono
// deleteCliente NO borra la fila, pone activo = 0 (baja lógica)
export const clientesApi = {
  list: () => client.get('/clientes').then((r) => r.data),
  get: (id) => client.get(`/cliente/${id}`).then((r) => r.data),
  create: (data) => client.post('/clientes', data).then((r) => r.data),
  update: (id, data) => client.put('/cliente', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/cliente', { data: { id } }).then((r) => r.data),
};

// ---------- Ventas ----------
// GET /ventas, GET /ventas/:id, POST /ventas, PUT /ventas (body id), DELETE /ventas (body id)
// postVentas espera: { cliente_id, total, productos: [{producto_id, cantidad, precio}, ...] }
// y internamente ya crea los detalles_ventas — no hace falta llamar a
// detallesVentasApi por separado desde el checkout.
export const ventasApi = {
  list: () => client.get('/ventas').then((r) => r.data),
  get: (id) => client.get(`/ventas/${id}`).then((r) => r.data),
  // create ahora responde { id, mensaje } en vez de un texto plano (para
  // poder saber el id del pedido recién creado, ej. mostrarlo al cliente).
  create: (data) => client.post('/ventas', data).then((r) => r.data),
  update: (id, data) => client.put('/ventas', { ...data, id }).then((r) => r.data),
  // Cambiar solo el estado del pedido (pendiente/pagado/preparando/enviado/entregado/cancelado)
  updateEstado: (id, estado) => client.put('/ventas/estado', { id, estado }).then((r) => r.data),
  remove: (id) => client.delete('/ventas', { data: { id } }).then((r) => r.data),
  // "Mis pedidos": solo trae los del cliente logueado (según el token, no
  // hace falta pasar cliente_id).
  misPedidos: () => client.get('/mis-pedidos').then((r) => r.data),
  miPedido: (id) => client.get(`/mis-pedidos/${id}`).then((r) => r.data),
};

// ---------- Detalles de venta ----------
// (No se usa desde el checkout —lo crea /ventas automáticamente— pero lo
// dejo disponible por si lo necesitás en el panel admin.)
export const detallesVentasApi = {
  list: () => client.get('/detallesVentas').then((r) => r.data),
  get: (id) => client.get(`/detallesVentas/${id}`).then((r) => r.data),
  create: (data) => client.post('/detallesVentas', data).then((r) => r.data),
  update: (id, data) => client.put('/detallesVentas', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/detallesVentas', { data: { id } }).then((r) => r.data),
};

// ---------- Entrada de mercadería ----------
// GET /entradaMercaderia, GET /:id, POST/PUT/DELETE (sin protección de token)
// postEntradaMercaderia espera: producto_id, fecha, cantidad, costo
export const entradaMercaderiaApi = {
  list: () => client.get('/entradaMercaderia').then((r) => r.data),
  get: (id) => client.get(`/entradaMercaderia/${id}`).then((r) => r.data),
  create: (data) => client.post('/entradaMercaderia', data).then((r) => r.data),
  update: (id, data) => client.put('/entradaMercaderia', { ...data, id }).then((r) => r.data),
  remove: (id) => client.delete('/entradaMercaderia', { data: { id } }).then((r) => r.data),
};

// ---------- Países ----------
// GET /paises -> lista de { id, nombre } para mostrar el nombre en los
// selects en vez de pedirle al usuario que sepa el id de memoria.
export const paisesApi = {
  list: () => client.get('/paises').then((r) => r.data),
};

// ---------- Imágenes de productos ----------
// GET /productos/:id/imagenes, POST /productos/:id/imagenes (multipart,
// campo "imagenes", admite varios archivos), DELETE /productosImagenes
// (body: { id }). Requiere producto ya creado (necesita su id).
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
// POST /newsletter body: { email } -> suscribe y le manda un aviso al admin
export const newsletterApi = {
  suscribirse: (email) => client.post('/newsletter', { email }).then((r) => r.data),
};

// ---------- Auth ----------
// POST /login body: { email, password } -> responde { token }  (¡sin wrapper!)
// POST /register body: { name, email, password, rol } -> responde { result: { userId } }
export const authApi = {
  login: (credentials) => client.post('/login', credentials).then((r) => r.data),
  register: (data) => client.post('/register', data).then((r) => r.data),
  // Paso 1: pide el link de recuperación por email
  solicitarRecuperacion: (email) => client.post('/recuperar-password', { email }).then((r) => r.data),
  // Paso 2: manda el token del link + la contraseña nueva
  restablecerPassword: (token, password) =>
    client.post('/restablecer-password', { token, password }).then((r) => r.data),
};