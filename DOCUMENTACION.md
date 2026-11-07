# Ordenia — documentación completa

Este es **el único documento que hace falta para entender Ordenia de punta a punta**: qué es, cómo está construido, por qué, dónde vive cada cosa, cómo se opera, qué trampas tiene y qué falta. Está escrito para que una persona o un agente que llega sin contexto pueda continuar el trabajo leyendo solo esto (y el código).

- **Última actualización:** 2026-11-07 · **Estado:** v1 completa, en producción.
- **Dueño del proyecto:** Joss (Josttin), marca DesarroJoss. Todo se responde y documenta en **español**.
- Otros archivos: `README.md` (resumen corto para GitHub), `CLAUDE.md` (reglas y estado para agentes), `SPEC.md` (alcance y fases originales). Si algo se contradice, **manda este documento**.

---

## 1. Qué es

Ordenia es un **catálogo en línea que arma el pedido por WhatsApp**, con **panel de administración** para el dueño del negocio.

1. El cliente abre un link desde el celular, busca y filtra prendas (talla, color, precio), ve el stock, arma un carrito y llena sus datos de entrega.
2. Al enviar, el pedido se **guarda** con número consecutivo (#0001, #0002…) y se **abre WhatsApp** con un mensaje ya armado dirigido al negocio (prendas, variantes, cantidades, envío, total, datos y forma de pago).
3. El dueño entra a un panel, ve los pedidos, los confirma, los envía y los entrega. Al confirmar se descuenta el stock; al cancelar un pedido confirmado, vuelve.

**No hay cobro en línea.** Se paga por transferencia o contra entrega, y eso se coordina por WhatsApp.

**Para quién:** negocios pequeños que hoy reciben pedidos a mano por WhatsApp (fotos de catálogo, preguntas una por una, sumas en calculadora, errores). La primera versión está pensada para ropa; la idea sirve para cualquier negocio que venda por chat con un catálogo en fotos.

**La demo:** una tienda de ropa ficticia llamada **Barrio** (estilo urbano, colores fuertes). Ordenia es la base; el nombre, el logo, el WhatsApp, el envío y el catálogo se cambian desde el panel.

## 2. Mapa rápido

| Qué | Dónde |
|---|---|
| Producción (tienda) | https://ordenia-six.vercel.app (alias: https://ordenia-desarro-joss.vercel.app) |
| Panel | https://ordenia-six.vercel.app/admin/login |
| Repo | https://github.com/desarrojoss/Ordenia — **privado**, rama `main` |
| Carpeta local | `DesarroJoss/proyectos/Ordenia` (repo totalmente independiente del repo de la fábrica) |
| Hosting | Vercel — equipo `desarro-joss`, proyecto `ordenia` (`prj_ZpA0VpvOS77loVW2mTZ037gAOCfK`), usuario `desarrojoss-3572`. Cada push a `main` despliega solo |
| Base de datos y auth | Firebase — proyecto `ordenia-joss` (número 652277692548), Firestore `(default)` en `nam5`, Auth con correo y contraseña. Plan Spark (gratuito, sin facturación) |
| Imágenes | Cloudinary — cloud name `g0eekwnl`, plan gratuito. Carpetas `ordenia/productos` y `ordenia/tienda` |
| Cuenta Google dueña de Firebase | `desarrojoss@gmail.com` |
| Usuario demo del panel | `demo@ordenia.app` / `Demo1234!` (pública a propósito: se muestra en el login) |
| Usuario dueño del panel | `desarrojoss@gmail.com` (la contraseña vive solo en `.env.local` como `ADMIN_PASSWORD`; **no** está en Vercel) |
| Portafolio | La card de Ordenia está en https://portafolio-xk85.vercel.app (repo `desarrojoss/Portafolio`) |

## 3. Alcance de la v1

**Cliente (público, móvil primero)**
- Catálogo con categorías, búsqueda sin tildes ni mayúsculas y filtros por talla, color, rango de precio y orden. Los filtros viven en la URL (formulario GET nativo, sin JavaScript).
- Ficha de producto: carrusel de fotos (en escritorio, cuadrícula), selector de color y talla (las tallas agotadas quedan tachadas), estado de stock ("Disponible", "Quedan N", "Agotado") y botón de carrito.
- Carrito que se conserva al recargar (`localStorage`), con cantidades limitadas al stock conocido.
- Checkout: nombre, teléfono, ciudad, dirección, nota opcional y pago (transferencia o contra entrega).
- Confirmación `/pedido/[id]`: resumen, botón "Enviar pedido por WhatsApp" y apertura automática de WhatsApp una sola vez.

**Dueño (panel con login)**
- **Resumen:** pedidos de hoy, por confirmar, ventas del día y del mes, variantes con poco stock (≤ 3).
- **Productos:** crear, editar, ocultar/mostrar y borrar; variantes (talla + color) con su stock; fotos (subida a Cloudinary, reordenar, portada).
- **Categorías:** crear, renombrar, ordenar y borrar (solo si no tiene productos).
- **Pedidos:** lista con filtro por estado y contadores, detalle con datos del cliente, botón para escribirle por WhatsApp y cambio de estado.
- **Configuración:** nombre, logo, mensaje de bienvenida, WhatsApp que recibe los pedidos, costo de envío y "envío gratis desde".
- **Demo pública:** credenciales visibles en el login, banner de demo y reinicio automático cada noche.

**Fuera de la v1 ("Después")**: varias tiendas en la misma app (multi-tenant), pagos en línea, cupones, envío por zonas/ciudad, notificaciones, estadísticas avanzadas, otros tipos de negocio, dominio propio por tienda. Una v2 solo se hace si Joss la pide.

## 4. Stack y versiones

| Capa | Tecnología |
|---|---|
| App | **Next.js 16.4.5** (App Router, Server Actions, **Cache Components**, `proxy.ts`), React 19.3, TypeScript 5 |
| Estilos | Tailwind CSS v4 (`@tailwindcss/turbopack`), tokens en `src/app/globals.css` |
| Tipografías | Archivo Black (títulos) y Space Grotesk (texto), vía `next/font/google` |
| Datos | `firebase-admin` 14.5 — **solo en el servidor**; no hay SDK de Firebase en el navegador |
| Imágenes | `cloudinary` 2.11 (servidor) + subida directa del navegador con firma; entrega por el CDN de Cloudinary mediante un loader propio de `next/image` |
| Pruebas | `node --test` con TypeScript nativo (Node 24) |
| Runtime | Node **24.x** (`engines` en `package.json`) |

Dependencias de runtime: solo `next`, `react`, `react-dom`, `firebase-admin` y `cloudinary`. No hay librerías de UI, de formularios ni de validación: todo es nativo.

> **Importante (Next 16):** esta versión cambia convenciones respecto a lo que muchos modelos conocen (`middleware` se llama `proxy.ts`, Cache Components, `PageProps<>`/`LayoutProps<>` globales, `updateTag`). Antes de escribir código de Next, lee `AGENTS.md` y la guía correspondiente en `node_modules/next/dist/docs/`.

## 5. Arquitectura

### 5.1 Una sola app, dos zonas
- `src/app/(tienda)/…` — tienda pública, con `Header` y `Footer`.
- `src/app/admin/…` — panel. `admin/login` es público; todo lo de `admin/(panel)/…` va protegido y comparte un layout con la barra del admin.
- `src/app/api/cron/reset-demo` — única ruta de API (reinicio de la demo).
- El layout raíz (`src/app/layout.tsx`) solo pone `<html>`, fuentes y estilos; cada zona pone su propio chrome.

### 5.2 Cache Components (muy importante)
El proyecto usa `cacheComponents: true`. Reglas que se siguen:
- **Lecturas públicas del catálogo** (`src/lib/catalog.ts`): funciones con `"use cache"` + `cacheLife("minutes")` + `cacheTag("catalog" | "settings")`. Así la tienda es rápida y barata (Firestore se lee poco).
- **Lo dinámico va detrás de `<Suspense>`**: cualquier cosa que lea `cookies()`, `searchParams`, `params` o la hora. Por eso `page.tsx` de la tienda es un cascarón estático y el catálogo real se renderiza en un componente async dentro de `<Suspense>`; el layout del panel pone la verificación de sesión dentro de `<Suspense>`.
- **Lecturas del admin sin caché**: `src/lib/admin-data.ts`, siempre con `await connection()` al inicio (si no, Next intenta prerenderizar la página con datos congelados).
- **Invalidación:** las Server Actions del admin llaman `updateTag("catalog")` / `updateTag("settings")` y la tienda refleja el cambio **al instante**. El cron usa `revalidateTag(tag, { expire: 0 })`.
- **Trampa:** Next conserva el **estado de las páginas ya visitadas** (React Activity). Tras una acción exitosa hay que dejar los estados del formulario listos (`setGuardando(false)`, vaciar campos si es "nuevo") o al volver la página queda bloqueada. Ya está resuelto en login, checkout, formulario de producto; los formularios que editan datos remontan con `key` (ver el de producto).

### 5.3 Acceso a datos
- **Todo Firestore pasa por el Admin SDK en el servidor.** No hay reglas públicas ni SDK de cliente: el navegador nunca habla con Firestore.
- `src/lib/firebase-admin.ts`: inicialización perezosa. El service account viaja entero en **una** variable base64 (`FIREBASE_SERVICE_ACCOUNT_BASE64`) para que pegarla en Vercel no rompa los saltos de línea de la clave privada.
- Mutaciones: **Server Actions** (`"use server"`) que validan y escriben. Las que cambian pedidos o stock usan **transacciones** de Firestore.
- Autenticación del cliente del panel: **no** hay SDK de Firebase Auth en el navegador. El login es una Server Action que llama a la API REST de Identity Toolkit (`accounts:signInWithPassword`) con la API key pública, y con el `idToken` resultante crea una **cookie de sesión** con el Admin SDK.

### 5.4 Estado del cliente
- Carrito: `src/lib/carrito-store.ts` (`useSyncExternalStore` sobre `localStorage`, clave `ordenia-carrito-v1`). **Solo sirve para mostrar**: el servidor recalcula todo al crear el pedido.
- Selección de variante y formularios: `useState` local.

### 5.5 Imágenes
- Se guardan como URL completa de Cloudinary (`https://res.cloudinary.com/g0eekwnl/image/upload/...`).
- `next.config.ts` configura `images.loader = "custom"` con `src/lib/cloudinary-loader.ts`, que inserta `f_auto,q_auto,w_<ancho>` en la URL: Cloudinary entrega la imagen ya optimizada y no se usa el optimizador de Next.
- **Subida desde el panel:** el cliente pide una firma a la Server Action `firmarSubida()` (que exige sesión), y sube **directo a Cloudinary** (así no se choca con el límite de cuerpo de Vercel). El secreto de Cloudinary nunca sale del servidor. Al guardar, el servidor acepta **solo** URLs que empiecen por `https://res.cloudinary.com/<cloud>/`.

## 6. Modelo de datos (Firestore)

Tipos en `src/lib/types.ts`. Todas las fechas son **milisegundos epoch** (números), todos los precios son **pesos colombianos enteros**.

| Colección / documento | Campos |
|---|---|
| `products/{slug}` | `id`, `slug` (= id del documento), `nombre`, `descripcion`, `categoriaId`, `precio`, `fotos[]` (URLs; la 1ª es la portada), `activo`, `variantes[{talla, color, stock, sku}]`, `creado` |
| `categories/{slug}` | `id`, `nombre`, `slug`, `orden` |
| `orders/{autoId}` | `numero`, `cliente{nombre, telefono, ciudad, direccion, nota}`, `items[{productoId, nombre, talla, color, cantidad, precio, foto}]`, `subtotal`, `envio`, `total`, `pago` (`transferencia`\|`contraentrega`), `estado`, `creado`, `stockDescontado?` |
| `settings/store` | `nombre`, `logoUrl`, `whatsapp` (con indicativo, solo dígitos), `envio`, `envioGratisDesde` (0 = nunca gratis), `bienvenida` |
| `counters/orders` | `ultimo` (último número de pedido usado) |

Notas:
- `products.id/slug`: se genera del nombre (sin tildes, kebab-case) y se vuelve único con sufijo `-2`, `-3`… **No cambia si se edita el nombre** (los links no se rompen).
- `variantes.sku`: se genera en el servidor (`SLUG-COLOR-TALLA`); no se edita a mano. Una variante es única por `(talla, color)` sin distinguir mayúsculas.
- `orders.items` es una **copia** (nombre, precio, foto) del momento del pedido: borrar o editar un producto no altera pedidos viejos.
- `orders` se identifica en la URL pública por su id aleatorio de Firestore (20 caracteres): la página `/pedido/[id]` es pública pero no adivinable, y lleva `noindex`.
- `stockDescontado` marca si el stock de ese pedido ya se restó, para saber si al cancelar hay que devolverlo.
- Índices: no hace falta ninguno compuesto. Las consultas son de un solo campo (`creado` con rango, `categoriaId ==`, `activo ==`, `orden`).

## 7. Rutas

**Tienda**
| Ruta | Qué hace |
|---|---|
| `/` | Catálogo con búsqueda, categorías (`?cat=`), filtros (`talla`, `color`, `min`, `max`, `orden`, `q`) |
| `/producto/[slug]` | Ficha. `generateStaticParams` prerenderiza los productos conocidos; los nuevos se resuelven en la primera visita. Producto inactivo o inexistente → 404 |
| `/carrito` | Carrito con totales |
| `/checkout` | Datos de entrega y pago; llama a la Server Action `crearPedido` |
| `/pedido/[id]` | Confirmación; con `?nuevo=1` abre WhatsApp una vez (guardado en `sessionStorage`) |

**Panel** (todo exige sesión salvo el login)
| Ruta | Qué hace |
|---|---|
| `/admin/login` | Login + tarjeta con credenciales demo |
| `/admin` | Resumen |
| `/admin/productos`, `/nuevo`, `/[id]` | Lista, crear, editar/borrar |
| `/admin/categorias` | CRUD de categorías |
| `/admin/pedidos`, `/[id]` | Lista (`?estado=`) y detalle con cambio de estado |
| `/admin/configuracion` | Ajustes de la tienda |

**API:** `GET /api/cron/reset-demo` (ver §10).

## 8. Reglas de negocio y flujos

### 8.1 Crear un pedido (`src/app/(tienda)/checkout/actions.ts`, `crearPedido`)
Una **transacción** de Firestore que:
1. Valida y limpia los datos (nombre ≥ 2, teléfono 7–15 dígitos, ciudad, dirección ≥ 5, pago válido, honeypot vacío, ≤ 40 líneas, cantidad entera 1–50). Une líneas repetidas.
2. Lee `settings/store`, el contador y los productos pedidos.
3. Por cada línea comprueba: producto activo, variante existente y **stock suficiente** (si no, error con mensaje claro, p. ej. "De Hoodie X (Azul, M) solo quedan 2").
4. **Recalcula** precios (los del catálogo, no los del cliente), subtotal, envío y total con `calcularTotales`.
5. Reserva el siguiente número (`counters/orders.ultimo + 1`) y crea el pedido en estado `nuevo`.

**No descuenta stock.** Un pedido nuevo no reserva nada (así los pedidos falsos no bloquean inventario).

Después el cliente ve `/pedido/[id]`, que arma el mensaje con `mensajePedido` (`src/lib/whatsapp.ts`) y lo manda a `https://wa.me/<whatsapp de settings>?text=…`. La apertura es una **navegación normal** (no `window.open`) para que los navegadores no la bloqueen.

### 8.2 Totales
`calcularTotales(items, envioFijo, gratisDesde)` (`src/lib/totales.ts`): `subtotal` = Σ precio × cantidad; envío = 0 si el carrito está vacío o si `gratisDesde > 0` y `subtotal ≥ gratisDesde`; si no, el envío fijo. `total = subtotal + envío`.

### 8.3 Estados y stock (`src/lib/pedido-estado.ts`, `src/app/admin/pedidos-actions.ts`)
- Flujo: `nuevo → confirmado → enviado → entregado`; se puede **cancelar** desde `nuevo`, `confirmado` o `enviado`. `entregado` y `cancelado` son finales.
- `cambiarEstado` valida la transición y mueve el stock **en la misma transacción**:
  - al pasar a `confirmado`: descuenta cada ítem (**falla** con aviso si no alcanza) y marca `stockDescontado = true`;
  - al `cancelar` un pedido con `stockDescontado`: devuelve el stock y lo desmarca;
  - cancelar un pedido `nuevo` no toca el stock; enviar/entregar tampoco.
- Si dos confirmaciones compiten por la última unidad, solo una gana y el stock nunca queda negativo (probado).

### 8.4 Resumen del panel (`src/lib/resumen.ts`)
- "Hoy" y "este mes" se cortan a medianoche de **Colombia (UTC-5, sin horario de verano)**, no de UTC.
- **Ventas** = pedidos `confirmado`, `enviado` o `entregado`. Los `nuevo` aún no son venta y los `cancelado` nunca lo fueron.
- Poco stock = variantes de productos activos con stock ≤ 3 (el panel muestra las 8 primeras y cuenta el resto).

### 8.5 Productos y categorías (`src/lib/producto-form.ts`, `src/app/admin/catalogo-actions.ts`)
- Validación pura y probada: nombre 2–80, precio entero ≥ 1.000, 1–8 fotos de nuestro Cloudinary, ≥ 1 variante, stock entero 0–9.999, sin variantes repetidas.
- Borrar un producto no afecta pedidos. Borrar una categoría con productos se rechaza.
- Las fotos que se quitan de un producto **no se borran de Cloudinary** (quedan huérfanas; ver §14).

### 8.6 Configuración (`src/lib/ajustes-form.ts`, `src/app/admin/ajustes-actions.ts`)
- Valida nombre, WhatsApp (10–15 dígitos, se limpia a solo números), envío 0–1.000.000, "gratis desde" ≥ 0 y logo (solo de nuestro Cloudinary o vacío).
- **El usuario demo no puede cambiar el WhatsApp:** el servidor lo ignora y conserva el actual (si no, un visitante desviaría los pedidos de otros visitantes a su número).
- El formulario acepta "15.000" o "$ 15,000"; texto no numérico se rechaza (antes se guardaba como 0 = envío gratis).

## 9. Seguridad

| Tema | Decisión |
|---|---|
| Confianza en el cliente | Ninguna: precios, stock, envío, total y número de pedido se calculan en el servidor, en transacción |
| Firestore | Solo Admin SDK; sin reglas públicas ni cliente |
| Sesión del panel | Cookie `admin_session`, `httpOnly`, `secure` en producción, `SameSite=Lax`, 5 días. Se verifica con `verifySessionCookie(cookie, true)` (firma, expiración y revocación) |
| `proxy.ts` | Solo un chequeo **optimista** (¿existe la cookie?) para redirigir rápido al login. **No** es la defensa: la defensa real es `requireAdmin()` |
| `requireAdmin()` | Se llama en el layout del panel **y al inicio de cada Server Action** del admin (las acciones se pueden invocar directo desde fuera) |
| Lista de correos | Firebase Auth **no permite apagar el registro abierto sin Identity Platform (facturación)**: cualquiera con la API key pública puede crear usuarios. Por eso solo entran al panel los correos de `ADMIN_EMAIL` y `DEMO_EMAIL`; un usuario registrado por fuera no recibe sesión (probado) |
| Mensajes de login | Mismo mensaje para "correo no permitido" y "contraseña mala" (no revela quién existe) |
| Demo pública | No puede cambiar el WhatsApp. Un cron diario restablece todo y borra de Cloudinary lo que subieron los visitantes |
| Cron | `/api/cron/reset-demo` exige `Authorization: Bearer $CRON_SECRET` (comparación en tiempo constante); sin clave, 401 |
| Imágenes | El servidor solo acepta URLs de `https://res.cloudinary.com/<nuestro cloud>/` |
| Formulario público | Honeypot oculto, límites de longitud y de cantidad |
| Secretos | Nunca en git ni en el chat. `.env.local` está en `.gitignore`; en Vercel las sensibles están como "Secret" |
| Contraseña del dueño | Solo en `.env.local` local (`ADMIN_PASSWORD`); no se sube a Vercel |

## 10. Reinicio automático de la demo

- `vercel.json` programa `GET /api/cron/reset-demo` a las `0 8 * * *` (08:00 UTC = **03:00 en Bogotá**).
- `src/lib/demo-reset.ts` → `reiniciarDemo()`: borra **todos** los pedidos, reescribe categorías, productos y `settings/store` desde `scripts/seed-data.mjs`, pone `counters/orders.ultimo = 0`, borra productos/categorías que no son de la semilla y elimina de Cloudinary (carpetas `ordenia/productos/` y `ordenia/tienda/`) todo lo que no sea una foto de la semilla. Las URLs de las fotos de la semilla se arman por convención (`ordenia/productos/<slug>-<n>.jpg`), así que **la semilla debe haberse corrido antes** para que esas fotos existan en Cloudinary.
- Se puede disparar a mano: `curl -H "Authorization: Bearer <CRON_SECRET>" https://ordenia-six.vercel.app/api/cron/reset-demo` → `{"ok":true,"fotosBorradas":N}`.
- **Ojo:** reinicia también el negocio "real" si algún día se usa esta misma instancia como tienda de verdad. Para un cliente real hay que desplegar otra instancia (o quitar el cron).

## 11. Estructura del código

```
.
├─ DOCUMENTACION.md            este documento
├─ README.md / CLAUDE.md / SPEC.md / AGENTS.md
├─ vercel.json                 cron de la demo
├─ next.config.ts              Cache Components, loader de imágenes, firebase-admin externo
├─ package.json                scripts, engines (Node 24), overrides (jose)
├─ scripts/
│  ├─ seed-data.mjs            datos de la tienda demo (6 categorías, 14 productos con variantes, ajustes)
│  └─ seed.mjs                 sube las fotos a Cloudinary y escribe en Firestore (idempotente)
├─ capturas/                   capturas por fase y `final/` (producción, móvil y escritorio)
└─ src/
   ├─ proxy.ts                 chequeo optimista de cookie para /admin
   ├─ app/
   │  ├─ layout.tsx, globals.css, not-found.tsx
   │  ├─ (tienda)/             layout con Header/Footer; page (catálogo); producto/[slug]; carrito; checkout (+actions.ts); pedido/[id]
   │  ├─ admin/
   │  │  ├─ login/page.tsx
   │  │  ├─ (panel)/           layout protegido; page (resumen); productos (+nuevo, [id]); categorias; pedidos (+[id]); configuracion
   │  │  ├─ actions.ts         iniciarSesion / cerrarSesion
   │  │  ├─ catalogo-actions.ts  firmarSubida, guardarProducto, alternarActivo, eliminarProducto, CRUD de categorías
   │  │  ├─ pedidos-actions.ts   cambiarEstado (estado + stock en transacción)
   │  │  └─ ajustes-actions.ts   guardarAjustes
   │  └─ api/cron/reset-demo/route.ts
   ├─ components/              UI de la tienda y del panel (ver nombres: product-card, filtros-form, selector-variante, carrito-*, checkout-form, abrir-whatsapp, admin-shell, producto-form, categorias-editor, cambiar-estado, ajustes-form, login-form…)
   └─ lib/
      ├─ types.ts              tipos del dominio
      ├─ firebase-admin.ts     getDb(), getAuthAdmin() (inicialización perezosa)
      ├─ catalog.ts            lecturas públicas cacheadas
      ├─ admin-data.ts         lecturas del admin (sin caché)
      ├─ auth-server.ts        cookie de sesión, lista de correos, getAdmin()/requireAdmin()
      ├─ carrito-store.ts      carrito en localStorage
      ├─ filtros.ts            lectura y aplicación de filtros del catálogo
      ├─ totales.ts, whatsapp.ts, pedido-estado.ts, resumen.ts   lógica pura (con pruebas)
      ├─ producto-form.ts, ajustes-form.ts                       validaciones puras (con pruebas)
      ├─ demo-reset.ts         reinicio de la demo
      ├─ cloudinary-loader.ts  loader de next/image
      └─ colores.ts, format.ts utilidades (colores → hex, COP, fechas en hora de Bogotá)
```

**Convenciones de código**
- La lógica de negocio delicada es **pura y sin dependencias** (no importa Firebase) para poder probarla con `node --test`. Esos módulos importan con extensión `.ts` (`allowImportingTsExtensions`).
- Una Server Action = valida → autoriza (`requireAdmin()` si es del panel) → escribe → invalida la caché → devuelve `{ok}` o `{ok:false, error}` con mensaje en español para mostrar al usuario.
- Estilo visual: clases utilitarias `caja` (borde grueso + sombra dura), `boton`, `chip`, `toque` (objetivo táctil mínimo de 44 px) en `globals.css`; colores `ink`, `paper`, `yellow`, `pink`, `blue`, `mint`.

## 12. Variables de entorno

Plantilla en `.env.local.example`. Local: `.env.local` (ignorado por git). Producción: Vercel → Environment Variables (solo entorno **Production**).

| Variable | Para qué | Secreta |
|---|---|---|
| `FIREBASE_SERVICE_ACCOUNT_BASE64` | Service account de Firebase en base64 (`firebase-adminsdk-fbsvc@ordenia-joss.iam.gserviceaccount.com`) | Sí |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | API key web de Firebase; solo valida correo y contraseña en el login (es pública por diseño) | No |
| `CLOUDINARY_CLOUD_NAME` | Cloud de Cloudinary | No |
| `CLOUDINARY_API_KEY` | | No |
| `CLOUDINARY_API_SECRET` | Firma de subidas y limpieza de la demo | Sí |
| `ADMIN_EMAIL` | Correo del dueño (único con acceso completo) | No |
| `DEMO_EMAIL` | Correo del usuario demo | No |
| `DEMO_PASSWORD` | Contraseña demo (se muestra en el login) | Pública |
| `CRON_SECRET` | Protege el cron de reinicio | Sí |
| `NEXT_PUBLIC_WHATSAPP_DEMO` | WhatsApp que usan la semilla y el reinicio (el WhatsApp "vivo" está en `settings/store`) | No |
| `ADMIN_PASSWORD` | **Solo local**: la usan scripts/pruebas para entrar como dueño | Sí — no va a Vercel |

## 13. Servicios externos y cómo se crearon

- **Firebase (`ordenia-joss`)**: creado con `firebase-tools` (proyecto, app web "Ordenia Web", Firestore `nam5`). El **acceso por correo y contraseña** se activó desde la consola (botón "Comenzar" de Authentication); no se puede por API sin facturación. Se habilitaron las APIs `identitytoolkit` e `iam`. El service account se generó por la API de IAM y se guardó directo en `.env.local` (base64), sin pasar por el chat. Usuarios creados en Auth: el dueño y `demo@ordenia.app`.
- **Cloudinary (`g0eekwnl`)**: cuenta gratuita creada por Joss; las claves se leyeron de su consola y se copiaron a `.env.local` sin mostrarlas.
- **Vercel**: `vercel link` conectó la carpeta con el proyecto `ordenia` del equipo `desarro-joss` y con el repo de GitHub. Las variables se cargaron con `vercel env add` (las sensibles con `--sensitive`). Se despliega con `vercel deploy --prod` o, normalmente, **solo con hacer push a `main`**.
- **Herramientas de CLI** usadas: `firebase-tools`, `vercel`, `gh`.
- **Logins que requieren a Joss** (nadie más puede hacerlos): Firebase CLI (`firebase login` en una terminal suya, cuenta `desarrojoss@gmail.com`: desde el entorno del agente cae en modo "código manual"), Google/Cloudinary/Vercel en el navegador. Truco que funcionó: abrir Chrome con el perfil `DesarroJoss/.perfil` y `--remote-debugging-port=9222`, que Joss inicie sesión y **no lo cierre**, y conectarse con Playwright por `connectOverCDP` (las sesiones de Google y Cloudinary se pierden al cerrar Chrome).

## 14. Desarrollo, pruebas y operación

### Correr en local
```bash
npm install
cp .env.local.example .env.local   # completar
npm run seed                        # categorías, 14 productos con fotos, ajustes (se puede repetir)
npm run dev                         # http://localhost:3000  · panel en /admin/login
```

| Comando | Qué hace |
|---|---|
| `npm run dev` / `build` / `start` | Desarrollo, build y servidor de producción |
| `npm run lint` | ESLint (incluye reglas de React que prohíben `setState` síncrono en efectos y `Date.now()` en render) |
| `npm test` | 17 pruebas de la lógica pura: filtros, totales, mensaje de WhatsApp, estados/stock, resumen y validaciones |
| `npm run seed` | Escribe la tienda demo (sube fotos de StockSnap, licencia CC0, a Cloudinary) |
| `npx next typegen` | Regenera los tipos de rutas (`PageProps<"/ruta">`) cuando se agregan rutas |

### Verificación (cómo se probó)
No hay pruebas E2E versionadas en el repo. Cada fase se verificó con **scripts de Playwright desechables** (no incluidos) que recorrían el flujo real en móvil (390×844) y escritorio (1280×900), y se repitieron sobre producción. Cubrieron, entre otros: filtros y búsqueda; carrito y persistencia; pedido de punta a punta con apertura de `wa.me` y contenido del mensaje; rechazo de sobre-stock y de precios manipulados; 5 pedidos simultáneos con números únicos; dos confirmaciones compitiendo por la última unidad; protección de `/admin`, cookie falsa, contraseña mala, usuario registrado pero no permitido; CRUD de categorías y productos con subida real a Cloudinary; estados y stock; configuración como demo y como dueño; cron (401/200) y restauración; auditoría responsive en 5 anchos (sin scroll horizontal, objetivos táctiles ≥ 44 px). Si se agregan funciones, repetir este tipo de verificación (y borrar los datos de prueba: se puede usar el propio cron).
- Al probar con Playwright: **esperar a que hidrate la página** antes de interactuar con formularios (un evento disparado antes se pierde), y recordar que los textos con `uppercase` de CSS devuelven mayúsculas en `innerText`.

### Operación habitual
- **Cambiar el WhatsApp del negocio:** panel → Configuración (como dueño). Es `settings/store.whatsapp`.
- **Agregar otro usuario administrador:** crearlo en Firebase Auth (correo y contraseña) **y** agregar su correo a la lista de `src/lib/auth-server.ts` (hoy sale de `ADMIN_EMAIL`/`DEMO_EMAIL`; para más de uno hay que ampliar `correosPermitidos()`).
- **Restablecer la demo a mano:** ver §10.
- **Rotar `CRON_SECRET` o claves:** cambiar en Vercel y en `.env.local`, y volver a desplegar.
- **Ver logs:** `vercel logs --deployment ordenia-six.vercel.app` (los errores reales aparecen ahí; la página en blanco sin catálogo suele ser un error del servidor).
- **Desplegar:** `git push origin main` (ver §15 sobre el autor del commit) o `vercel deploy --prod`.

## 15. Reglas de trabajo y trampas conocidas

**Reglas**
- Una fase a la vez, verificada de punta a punta antes de la siguiente; cada versión del proyecto es completa, no un MVP a medias.
- Commits pequeños en español, push a `origin main`. Los commits de este repo **deben salir como `desarrojoss <322189278+desarrojoss@users.noreply.github.com>`**: el Git global de Joss lo aplica solo dentro de `DesarroJoss/proyectos/` (`includeIf` → `~/.gitconfig-desarrojoss`). **Vercel bloquea los deploys si el autor del commit no pertenece a la cuenta** (pasó una vez con `josttin2003@gmail.com`; el commit bloqueado quedó en el historial de Vercel, no afecta al sitio). Antes del primer commit de un repo nuevo, comprobar `git config user.email`.
- Nunca commitear `.env.local`, service accounts ni claves. Credenciales: no pasan por el chat ni por archivos versionados.
- No importar código de Quotia (otro proyecto): son repos independientes.
- Responder y documentar en español.

**Trampas**
1. **`jose` 6 en Vercel:** `firebase-admin/auth` → `jwks-rsa` → `jose` 6 (solo ESM) rompía con `ERR_REQUIRE_ESM` y la tienda salía sin productos. Solución vigente: `overrides` en `package.json` (`jwks-rsa → jose@4.15.9`) **y** `serverExternalPackages: ["firebase-admin"]` en `next.config.ts`. No quitar ninguno de los dos.
2. **Git Credential Manager se cuelga** en este entorno al hacer `git push`. Empujar con el acceso de `gh`:
   `GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c 'credential.helper=!"C:/Program Files/GitHub CLI/gh.exe" auth git-credential' push origin main`
3. **Estado conservado entre páginas** (Cache Components): resetear estados tras acciones exitosas (§5.2).
4. **`sr-only` dentro de una tabla con `overflow-x-auto`** desbordaba la página en móvil: el contenedor necesita `relative`.
5. **`FileList` viva:** al subir fotos, copiar `Array.from(files)` antes de limpiar el `<input>` (si no, la subida no hace nada).
6. **`Date.now()`/aleatorios en render** rompen el prerender con Cache Components: usar `await connection()` antes, o moverlo a una función de `src/lib` (el lint también lo marca).
7. **Avisos en los logs de Vercel** del tipo "unstable value `Date.now()`/`randomBytes` while prerendering" en rutas del admin y `/pedido/[id]`: las páginas funcionan (se renderizan por petición); no se encontró su origen exacto y no afectan a los visitantes.
8. **Fotos huérfanas:** quitar o reemplazar una foto en el panel no la borra de Cloudinary. El reinicio de la demo sí limpia lo ajeno a la semilla; en una tienda real habría que limpiar a mano o con un script.
9. **Las fotos de la demo** son de stock (StockSnap, CC0), casi todas de estilo de vida y no de producto: sirven para la demo; una tienda real sube las suyas.
10. **La apertura automática de WhatsApp** se probó simulada (se interceptó `wa.me`); en un teléfono real conviene verificarla en iOS y Android.
11. **ESLint de React** es estricto: no `setState` síncrono dentro de `useEffect`, no `Date.now()` ni aleatorios durante el render.

## 16. Historial de construcción (2026-11-07)

Se construyó en un solo día por fases, cada una verificada y con su commit y push. Joss aprobó el plan y dio la orden de cada fase.

**Decisiones tomadas con Joss antes de escribir código**
- Nombre **Ordenia** (familia "-ia" como Quotia); demo = tienda de ropa **"Barrio"** (estilo urbano y colorido).
- Moneda COP, **envío fijo** con envío gratis desde un monto.
- El **stock se descuenta al confirmar**, no al pedir.
- **Admin demo público** con reinicio diario; los pedidos de la demo llegan al **WhatsApp real de Joss** (que la demo no puede cambiar).
- Fotos: libres de Unsplash (se usó StockSnap CC0 porque Unsplash bloquea la descarga automatizada).
- **Despliegue por el agente** con Vercel CLI (Joss solo inicia sesión); commits por paso y push al cerrar cada fase.
- Verificación: flujo real con Playwright + build + lint; pruebas unitarias solo para la lógica delicada.
- Bitácora de contenido: capturas por fase; la **pieza de TikTok la decide y sube Joss** (los proyectos son de fin de semana; lunes a viernes manda su propio contenido).

**Fases**
| Fase | Qué se hizo |
|---|---|
| 0 Cuentas | Firebase, Cloudinary y Vercel; claves en `.env.local`; usuario dueño y demo; verificación de lectura/escritura y subida |
| 1 Base y catálogo | Identidad "Barrio", semilla (6 categorías, 14 productos), catálogo con filtros en URL, ficha con variantes y stock, lecturas cacheadas |
| 2 Carrito y pedido | Carrito, checkout, `crearPedido` en transacción con consecutivo, mensaje y apertura de WhatsApp, confirmación |
| 3 Acceso admin | Login por Server Action, cookie de sesión, `proxy.ts`, lista de correos permitidos, layout y resumen, credenciales demo |
| 4 Admin de catálogo | CRUD de productos y categorías, variantes y stock, subida firmada a Cloudinary |
| 5 Pedidos y configuración | Estados con stock transaccional, configuración, reinicio de la demo (cron) |
| 6 Despliegue | Vercel, variables, cron; arreglos de `jose` y del autor del commit; prueba completa en producción |
| 7 Cierre | Auditoría responsive y correcciones, README, capturas finales, card en el Portafolio, esta documentación |

## 17. Portafolio, contenido y relación con DesarroJoss

- **Portafolio:** la card de Ordenia se agregó en `../Portafolio` (`src/app/page.tsx`, imagen `public/ordenia-og.png`, 1200×630). No lleva enlace al repo porque es privado; si Joss lo hace público, se agrega `repoUrl`. Las cards se actualizan cuando haya una v2 o cambios grandes.
- **Capturas reales:** `capturas/final/` (móvil 390×844 a 2× y escritorio, de producción) y `capturas/fase*.png`. `capturas/final/mensaje-whatsapp.txt` es el texto exacto que genera la app. `og-portafolio.png` es la imagen de la card.
- **Contenido (TikTok):** la fábrica de contenido vive en `DesarroJoss/` (carpeta padre). **Fin de semana 1 (publicado 2026-11-07):** video de 2:10 con 29 slides y capturas reales (móvil y PC) en TikTok; registrado en `../../contenido/historial.md` con lo ya cubierto, para no repetirlo en una v2. De lunes a viernes publica el contenido propio de Joss; las piezas de proyectos son de fin de semana. Para armarla: capturas de `capturas/final/` + `node ../../fabrica/slides.mjs contenido/<día>` (la herramienta acepta una captura por slide con la clave `"imagen"`) y `node ../../fabrica/video.mjs contenido/<día>` para el video.
- Reglas de marca (confidencialidad de su trabajo profesional, sin cifras inventadas, no repetir pilares) están en `DesarroJoss/marca/voz.md`.

## 18. Pendientes e ideas (no son compromisos)

- Probar la apertura de WhatsApp en un teléfono real (iOS y Android).
- Reemplazar las fotos de la demo por fotos de producto reales.
- Si se usa con un negocio real: instancia propia (sin cron de reinicio), dominio propio, WhatsApp real, y limpieza de fotos huérfanas.
- v2 (solo si Joss lo pide): multi-tienda, pagos en línea, cupones, envío por zonas, notificaciones, estadísticas, otros tipos de negocio, más de un administrador sin tocar código.
