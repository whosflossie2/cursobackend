# TERRA — Cafés de origen (Frontend)

Frontend en React + Vite + Tailwind conectado a tu backend real `cursobackend`
(Express + MySQL). Tienda pública (catálogo, producto, carrito, checkout) +
panel admin (productos, categorías, clientes, ventas, entrada de mercadería).

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre en `http://localhost:5173`. Por defecto apunta a `http://localhost:3000`
(tu backend). Se puede cambiar en `.env`:

```bash
VITE_API_URL=http://localhost:3000
```

## ⚠️ Antes de probarlo, hacé esto en tu backend

1. **Instalá y activá CORS**, si no el navegador bloquea las peticiones desde
   el frontend (puerto 5173) hacia la API (puerto 3000):
   ```bash
   npm install cors
   ```
   y en `index.js` agregá `app.use(cors())` antes de las rutas. Te dejé un
   `index.js` ya corregido junto a este proyecto — podés pisar el tuyo con ese.

2. **Reemplazá `services/categoriasServices.js`** por el que te dejé
   corregido. El original tenía nombres de función que no coincidían con lo
   que llama `categoriasControllers.js` (`postCategoria` vs `postCategorias`,
   etc.) y el SQL insertaba columnas de `productos` que no existen en
   `categorias`. Sin este fix, crear/editar/borrar categorías tira error 500
   (el listado sí funcionaba porque esos nombres sí coincidían).

3. **Registro sin `cliente_id`**: cuando alguien se registra desde `/register`,
   tu backend solo inserta en `Users` — no crea ni vincula una fila en
   `clientes`. Esto significa que el checkout puede fallar o guardar la venta
   sin cliente asociado. Por ahora el frontend avisa con un mensaje si detecta
   que la cuenta no tiene `cliente_id`. Si querés, en algún momento podemos
   ajustar `register()` en el backend para que también cree el cliente.

## Cómo carga productos y categorías

El catálogo lee directo de `GET /productos` y `GET /categorias` — así que
cualquier fila que insertes desde **phpMyAdmin** aparece automáticamente en
la tienda, no hace falta pasar por el panel admin. Lo mismo para categorías.

Recordá que tu tabla `productos` necesita, como mínimo: `nombre`, `precio`,
`stock`, `categoria_id`, `pais_id` (no hay columna de imagen ni descripción
en el INSERT que arma tu backend, así que esos campos no se usan).

## Particularidades de tus endpoints (ya contempladas en el código)

| Recurso     | Notas |
|-------------|-------|
| `/productos`| GET admite `:id`. POST protegido (admin). PUT/DELETE mandan `id` por **body**, no por URL. POST espera `nombre, precio, stock, categoria_id, pais_id`. |
| `/categorias`| Mismo patrón que productos. POST/PUT/DELETE protegidos (admin). |
| `/clientes` (plural) | Listado y alta, protegidos (admin). |
| `/cliente` (singular) | GET `:id`, PUT y DELETE — protegidos, y el GET además exige que sea el propio cliente (`cliente_id` del token). DELETE hace baja lógica (`activo = 0`), no borra la fila. |
| `/ventas` | POST espera `{ cliente_id, total, productos: [{producto_id, cantidad, precio}] }` — arma los `detalles_ventas` automáticamente. No hace falta llamar a `/detallesVentas` por separado. |
| `/entradaMercaderia` | CRUD estándar, sin protección de token. |
| `/login` | Devuelve `{ token }` sin nada más — el frontend decodifica el JWT para sacar `id`, `rol`, `cliente_id`. |
| `/register`| Devuelve `{ result: { userId } }`, sin token — el frontend hace login automáticamente después. |

**Importante**: el header `Authorization` se manda con el token **crudo**
(sin `Bearer `), porque así lo lee tu `verificarToken.js`.

`rol`: 1 = admin, 2 = cliente (según `verificarToken.js` y lo que ya
probaste en Postman).

## Estructura

```
src/
  api/          -> cliente axios + funciones por recurso, ya ajustadas a tus rutas reales
  context/      -> AuthContext (decodifica el JWT) y CartContext (carrito en localStorage)
  components/   -> Navbar, Footer, ProductCard, guards de rutas, etc.
  pages/        -> Home, Catálogo, Producto, Carrito, Checkout, Login, Register
  pages/admin/  -> panel admin (tabla CRUD genérica reutilizada por entidad)
```

## Estilo

Paleta café: tueste oscuro (`#2A1D14`), arena tostada (`#EFE4D3`), marrón
tostado (`#4B3621`) y un acento cobrizo especiado (`#A6431D`). Tipografía
Fraunces (títulos) + Work Sans (texto).
