# TERRA — Cafés de Origen (backend)

API REST de la tienda. Maneja productos, categorías, usuarios, ventas,
suscripciones, cupones, newsletter, reportes y caja. El frontend (React) la
consume por HTTP.

## Stack

- Node.js + Express 5
- MySQL / MariaDB (driver `mysql2`)
- Autenticación con JWT (`jsonwebtoken`) y contraseñas con `bcrypt`
- Subida de imágenes con `multer`
- Correos con `nodemailer` (Gmail)
- Reportes con `exceljs` (Excel) y `pdfkit` (PDF)

## Requisitos

- Node.js 20 o superior
- MySQL o MariaDB (por ejemplo, el que trae XAMPP)

## Puesta en marcha

### 1. Instalar dependencias

```bash
npm install
npm install mysql2 bcrypt
```

El segundo comando es necesario porque `mysql2` y `bcrypt` se usan en el
código pero no están declarados en `package.json` (ver "Pendientes conocidos").

### 2. Crear la base de datos

El archivo `ecommerce.sql` trae las tablas y los datos, pero **no crea la base**.
Primero creala vacía (con el nombre que quieras) y después importá el archivo:

```sql
CREATE DATABASE ecommerce CHARACTER SET utf8mb4;
```

Luego importá `ecommerce.sql` desde phpMyAdmin (pestaña Importar) o por consola:

```bash
mysql -u root -p ecommerce < ecommerce.sql
```

### 3. Configurar las variables de entorno

Creá un archivo `.env` en esta carpeta (junto a `index.js`):

```
# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_PORT=3306
DB_DATABASE=ecommerce

# Clave con la que se firman los tokens de sesión (poné una larga y aleatoria)
SECRET=cambiar_por_una_clave_larga_y_secreta

# Correos (Gmail)
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASSWORD=contraseña_de_aplicacion_de_gmail
ADMIN_EMAIL=

# URL del frontend (para armar el link de recuperación de contraseña)
FRONTEND_URL=http://localhost:5173
```

Notas:

- `EMAIL_PASSWORD` **no** es la contraseña normal de Gmail: es una
  "contraseña de aplicación". Se genera en
  https://myaccount.google.com/apppasswords (requiere verificación en dos pasos).
- `ADMIN_EMAIL` es opcional: a dónde avisar de nuevos suscriptores del
  newsletter. Si queda vacío se usa `EMAIL_USER`.
- **Nunca subas el `.env` a un repositorio ni lo compartas.** Ya está en
  `.gitignore`.

### 4. Iniciar el servidor

```bash
npm start
```

Usa `nodemon`, así que se reinicia solo al guardar cambios. Queda escuchando
en `http://localhost:3000` (el puerto está fijo en `index.js`).

Para verificar que funciona, abrí `http://localhost:3000/productos` en el
navegador: tiene que devolver la lista de productos.

## Crear un usuario administrador

`POST /register` siempre crea usuarios **clientes** (rol 2); esto es a
propósito, para que nadie pueda registrarse como admin. Para dar permisos de
admin:

1. Registrate normalmente desde la tienda.
2. Marcá tu usuario como admin en la base:

```sql
UPDATE users SET rol = 1 WHERE email = 'tu_email@ejemplo.com';
```

3. Cerrá sesión y volvé a entrar (el rol viaja dentro del token).

Roles: `1` = administrador, `2` = cliente.

## Autenticación

`POST /login` devuelve `{ "token": "..." }`. El token dura 4 horas y se envía
en el header `Authorization` **tal cual, sin el prefijo `Bearer`**:

```
Authorization: eyJhbGciOi...
```

## Rutas principales

**Públicas** (sin token)

| Método | Ruta                          | Descripción                          |
| ------ | ----------------------------- | ------------------------------------ |
| GET    | `/productos`, `/productos/:id`| Catálogo (con imágenes)              |
| GET    | `/productos/:id/imagenes`     | Imágenes de un producto              |
| GET    | `/categorias`, `/categorias/:id` | Categorías                        |
| GET    | `/paises`                     | Países de origen                     |
| GET    | `/nav-items`                  | Items extra del menú                 |
| GET    | `/planes-suscripcion`, `/planes-suscripcion/:id` | Planes activos    |
| POST   | `/login`, `/register`         | Acceso y registro                    |
| POST   | `/recuperar-password`, `/restablecer-password` | Recuperar cuenta    |
| POST   | `/newsletter`                 | Suscribirse al club                  |
| POST   | `/ventas`                     | Crear un pedido (checkout)           |
| GET    | `/uploads/...`                | Imágenes subidas                     |

**Cliente logueado**

| Método | Ruta                               | Descripción                    |
| ------ | ---------------------------------- | ------------------------------ |
| GET    | `/mis-pedidos`, `/mis-pedidos/:id` | Sus pedidos                    |
| GET    | `/cliente/:id`                     | Sus datos                      |
| POST   | `/cupones/validar`                 | Validar un cupón               |
| POST   | `/suscripciones`                   | Contratar un plan              |
| GET    | `/mis-suscripciones`, `/mis-suscripciones/:id` | Sus suscripciones  |
| PUT    | `/mis-suscripciones/estado`        | Pausar, reactivar o cancelar   |

**Solo administrador**

Alta, edición y baja de `/productos`, `/categorias`, `/clientes`, `/cupones`,
`/nav-items`, `/planes-suscripcion`, `/entradaMercaderia`, `/detallesVentas`
y `/ventas`; subida y borrado de imágenes de producto; listado de
`/suscripciones`; cambio de estado de ventas y suscripciones; comprobantes
(`/ventas/:id/comprobante` y `/pdf`); reportes (`/reportes/...`, con
exportación a Excel, PDF y CSV) y caja diaria (`/caja/...`).

## Cómo se calcula una venta

`POST /ventas` **no confía en los precios que manda el frontend**: el servidor
busca cada producto, descuenta stock, calcula el subtotal, el costo de envío y
el cupón por su cuenta.

Envío (`config/envio.js`):

| Destino                | Costo |
| ---------------------- | ----- |
| Montevideo             | $150  |
| Canelones y San José   | $200  |
| Resto del país         | $350  |
| Compras desde $3.000   | Gratis |

Si cambiás estos valores, cambialos también en `src/utils/envio.js` del
frontend (solo se usa para mostrar una estimación).

Importante: hoy **no hay pasarela de pago integrada**. El campo `metodo_pago`
(Mercado Pago / Red de cobranza) es solo una etiqueta y el pedido queda como
pendiente.

## Estructura

```
index.js          Arranque del servidor y registro de rutas
config/           Conexión a la base (conn.js) y costos de envío (envio.js)
controllers/      Definen las rutas y sus permisos
services/         Lógica de negocio y consultas SQL
middleware/       verificarToken (sesión y rol), verificarGet, upload (multer)
utils/            Exportación a Excel/PDF/CSV
uploads/          Imágenes de productos subidas desde el admin
ecommerce.sql     Estructura y datos de la base
```

## Pendientes conocidos

Cosas detectadas al revisar el proyecto, ordenadas por importancia:

1. **`GET /newsletter` es público.** Devuelve la lista de emails de los
   suscriptores a cualquiera. Debería exigir sesión de admin
   (`verificarToken.verificar, verificarToken.admin`).
2. **Las rutas `/florencia` son públicas** y permiten crear, editar y borrar
   registros de la tabla `florencia` sin sesión. Parecen de práctica; si no se
   usan, conviene eliminar `controllers/FlorenciaControllers.js`,
   `services/FlorenciaServices.js` y su línea en `index.js`.
3. **`package.json` no declara `mysql2` ni `bcrypt`.** Funcionan en la máquina
   donde ya están instalados, pero un `npm install` limpio no los trae.
   Se arregla con `npm install mysql2 bcrypt`.
4. **El checkout de invitado no funciona en la práctica:** la columna
   `ventas.cliente_id` no admite nulos, así que hace falta estar logueado.
5. **Email duplicado en el newsletter** devuelve error 500 en vez de un aviso
   amigable (el frontend ya lo maneja).
6. **Mayúsculas en nombres de archivo:** `productosImagenesControllers.js`
   importa `productosImagenesServices`, pero el archivo se llama
   `productosimagenesservices.js`. En Windows y Mac funciona; en Linux (por
   ejemplo, en un servidor) falla.
7. **Las imágenes subidas no se redimensionan** y pueden pesar 3–5 MB cada una.
8. **Sin CORS restringido:** `app.use(cors())` acepta pedidos de cualquier
   origen. Al publicar, conviene limitarlo a la URL del frontend.
9. `cuentas.js` es un archivo de práctica y no se usa.

## Seguridad al publicar

- Cambiá `SECRET` por una clave larga y aleatoria; si se filtra, cualquiera
  puede fabricar tokens de administrador.
- Si el `.env` o sus valores se compartieron alguna vez (por ejemplo, dentro de
  un zip), cambiá la contraseña de la base, la contraseña de aplicación de
  Gmail y `SECRET`.
- No expongas MySQL a internet; que solo lo alcance el servidor.