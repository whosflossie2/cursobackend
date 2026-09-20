# TERRA — Cafés de Origen (frontend)

Tienda online de café de especialidad. Este proyecto es el **frontend**: una
aplicación React que consume la API del backend (Express + MySQL).

## Stack

- React 19 + React Router 7
- Vite 7
- Tailwind CSS 4
- Axios (cliente HTTP)
- lucide-react (íconos)
- Leaflet (mapa de dirección en el checkout)
- Tipografías autoalojadas: Archivo y Inter (`@fontsource-variable`)

## Requisitos

- Node.js 20 o superior
- El **backend** corriendo (por defecto en `http://localhost:3000`)

## Puesta en marcha

```bash
npm install
npm run dev
```

Se abre en `http://localhost:5173`.

Scripts disponibles:

| Comando           | Qué hace                                   |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con recarga en vivo |
| `npm run build`   | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente el build de producción    |

## Configuración

Copiá `.env.example` a `.env` y ajustá la dirección del backend:

```
VITE_API_URL=http://localhost:3000
```

Si no la definís, usa `http://localhost:3000`.

## Cómo se conectan frontend y backend

Son dos proyectos separados que se hablan por HTTP. **Tienen que estar los dos
corriendo a la vez.**

1. Levantá el backend (puerto 3000).
2. Levantá el frontend (`npm run dev`, puerto 5173).

Todos los productos, categorías, precios, stock, menú y planes vienen de la
base de datos a través de la API. No hay datos de ejemplo cargados en el
frontend.

## Rutas

**Tienda**

| Ruta                          | Página                                   |
| ----------------------------- | ---------------------------------------- |
| `/`                           | Inicio                                   |
| `/catalogo`                   | Catálogo (`?categoria=ID` para filtrar)  |
| `/productos/:id`              | Ficha de producto                        |
| `/carrito`                    | Carrito completo                         |
| `/suscripciones`              | Planes de suscripción                    |

**Cuenta** (requieren iniciar sesión, salvo las de acceso)

| Ruta                          | Página                                   |
| ----------------------------- | ---------------------------------------- |
| `/login`, `/register`         | Acceso y registro                        |
| `/recuperar-password`         | Pedir recuperación de contraseña         |
| `/restablecer-password`       | Definir nueva contraseña (link por mail) |
| `/checkout`                   | Pago y envío                             |
| `/suscripcion/:planId/checkout` | Contratar un plan                      |
| `/mi-cuenta`                  | Pedidos y suscripciones                  |
| `/mis-pedidos/:id`            | Detalle de un pedido                     |

**Panel admin** (solo usuarios con rol admin): `/admin`

Resumen, productos, categorías, menú del sitio, clientes, cupones, ventas,
entrada de mercadería, reportes, caja diaria, suscripciones y planes de
suscripción.

## Estructura

```
src/
├── api/          Cliente HTTP y funciones por recurso (productos, ventas, etc.)
├── components/   Header, Hero, ProductCard, ProductGrid, CartDrawer, Footer…
├── content/      Textos y fotos del Inicio (home.js)
├── context/      Sesión (AuthContext), carrito (CartContext) y UI del carrito
├── hooks/        Carga de productos, categorías y menú
├── pages/        Una por ruta; admin/ contiene el panel
└── utils/        Formato de precios, imágenes y costo de envío
```

## Cosas para saber

**Sesión.** El token se guarda en `localStorage` y se envía en el header
`Authorization` tal cual, **sin** el prefijo `Bearer` (así lo espera el
backend). Si el token vence, se cierra la sesión y se vuelve al login.
Rol `1` = admin, rol `2` = cliente.

**Carrito.** Vive en `localStorage` (clave `cart`). Cada producto respeta su
stock: no se puede superar lo disponible. El costo de envío que se ve en el
checkout es una estimación; el valor definitivo lo calcula el backend.

**Menú de navegación.** Se arma con "Ver todo" + las categorías + los items
que se cargan en el admin (Menú del sitio).

**Nuevos ingresos.** Muestra los 8 productos con id más alto.

## Cómo editar contenido

- **Textos y fotos del Inicio** (hero, las tres ideas de marca, bloques de
  imagen y texto): `src/content/home.js`.
- **Umbral de envío gratis:** `src/utils/envio.js` (espejo de
  `config/envio.js` del backend; si cambia uno, cambiar el otro).
- **Productos, categorías, menú, planes y cupones:** desde el panel admin, no
  desde el código.

## Diseño

Dirección editorial: mucho espacio, fotografía grande, titulares pesados en
mayúsculas y bloques de color sólido.

- **Paleta:** off-white, negro suave, terracota, marrón café, beige y verde
  desaturado. Los colores están en `tailwind.config.js` y `src/index.css`.
- **Tipografía:** Archivo (titulares) e Inter (texto). Clases útiles:
  `.display`, `.t-hero`, `.t-mega`, `.t-xl`, `.t-l`, `.eyebrow`.
- **Movimiento:** entradas suaves al hacer scroll (`components/Reveal.jsx`),
  hover sutil en imágenes y cambio a segunda foto cuando el producto la tiene.
  Respeta la preferencia "reducir movimiento" del sistema.
- **Espaciado:** variables `--gutter` y `--section-y` en `src/index.css`.

## Producción

```bash
npm run build
```

Genera la carpeta `dist/`. Al publicarla:

1. Definí `VITE_API_URL` con la URL pública del backend **antes** de
   compilar.
2. Configurá el servidor para que cualquier ruta devuelva `index.html`
   (necesario para que funcionen `/catalogo`, `/admin`, etc. al recargar).
3. En el backend, actualizá la variable `FRONTEND_URL` con la URL pública de
   la tienda (se usa en los links de recuperación de contraseña).