# Ordenia — especificación

> Resumen del alcance y las fases originales. **La referencia completa y vigente es [DOCUMENTACION.md](DOCUMENTACION.md)**.

Fuente de verdad del alcance. Lo que no está en v1 va a la sección "Después". Decidido con Joss el 2026-11-07.

## Qué es
Catálogo en línea que arma el pedido por WhatsApp. El cliente entra a un link, elige productos (talla y color), llena sus datos de entrega y envía el pedido: le llega al negocio un mensaje de WhatsApp ya armado y el pedido queda guardado en un panel de administración. Demo: una tienda de ropa ficticia.

## Para quién
Negocios pequeños (empezando por ropa) que hoy reciben pedidos a mano por WhatsApp: fotos del catálogo, preguntas una por una, sumas en calculadora, errores. El portafolio muestra lo que DesarroJoss construye para un negocio.

## v1 (completa, de inicio a fin, una sola tienda)

### Cliente (público, mobile-first)
- Catálogo con categorías, búsqueda y filtros (talla, color, rango de precio).
- Ficha de producto con variantes (talla/color), varias fotos, stock visible.
- Carrito que se conserva al recargar (localStorage).
- Checkout: nombre, teléfono, ciudad y dirección, nota y método de pago (transferencia o contra entrega). Sin cobro en línea.
- Al enviar: guarda el pedido con número consecutivo (#0001...) y abre WhatsApp (`wa.me`) con el mensaje armado: productos, variantes, cantidades, envío, total y datos.
- Página de confirmación del pedido.

### Dueño (admin con login, un solo usuario)
- Resumen: pedidos de hoy, ventas del día/mes, productos con poco stock.
- Productos: crear, editar, ocultar; variantes (talla/color) con su stock; precio; fotos.
- Categorías.
- Pedidos: lista con filtro por estado, detalle, cambio de estado (nuevo → confirmado → enviado → entregado / cancelado). Descuenta stock al confirmar y lo devuelve al cancelar.
- Configuración de la tienda: nombre, logo, número de WhatsApp, costo de envío, mensaje de bienvenida.
- Subida de imágenes (Cloudinary).

## Stack
| Capa | Tecnología |
|---|---|
| Frontend + backend | Next.js 16 (App Router, Server Actions, Route Handlers) + TypeScript, un solo proyecto, como Quotia |
| Estilos | Tailwind CSS v4 |
| Base de datos | Firebase Firestore, solo vía Admin SDK en el servidor (sin SDK cliente, sin reglas públicas) |
| Auth admin | Firebase Auth (email/password) + cookie de sesión verificada en servidor; mismo patrón que Quotia (`src/proxy.ts`, `src/lib/auth-server.ts`) |
| Imágenes | Cloudinary (capa gratuita), subida firmada desde el servidor |
| Despliegue | Vercel (lo hace Joss) |

## Modelo de datos (Firestore)
- `products/{id}`: nombre, descripción, categoriaId, precio, fotos[], activo, variantes[{talla, color, stock, sku}], creado.
- `categories/{id}`: nombre, slug, orden.
- `orders/{id}`: numero, cliente{nombre, telefono, ciudad, direccion, nota}, items[{productoId, nombre, talla, color, cantidad, precio}], envio, total, pago, estado, creado.
- `settings/store`: nombre, logoUrl, whatsapp, envio, bienvenida.
- `counters/orders`: último número de pedido (se incrementa en transacción).

## Rutas
- Público: `/` (catálogo), `/producto/[slug]`, `/carrito`, `/checkout`, `/pedido/[id]`.
- Admin (protegido): `/admin` (resumen), `/admin/productos`, `/admin/categorias`, `/admin/pedidos`, `/admin/configuracion`; `/admin/login` público.

## Decisiones (alineadas con Joss el 2026-11-07)
- Tienda demo **"Barrio"**: streetwear urbano, colores fuertes, tipografía gruesa.
- Precios en **COP** ($89.900). **Envío fijo** configurable, con envío gratis desde un monto.
- El stock se descuenta **al confirmar** el pedido y vuelve al cancelarlo. Precios y stock siempre se recalculan en el servidor: no se confía en el cliente.
- **Admin demo público**: credenciales demo visibles en `/admin/login`. Un cron diario de Vercel restablece los datos desde la semilla. La cuenta real de Joss es un usuario aparte.
- Los pedidos de la demo llegan al **WhatsApp real de Joss** (se guarda en `settings/store`, no en el código).
- **Fotos**: ~12 prendas de Unsplash (licencia libre) que un script semilla sube a Cloudinary.
- **Despliegue**: lo hago yo con Vercel CLI (Joss inicia sesión en el navegador). Después, cada push a `main` despliega solo.
- **Git**: commits pequeños en español directo a `main`; push al cerrar cada fase verificada.
- **Verificación**: al cerrar cada fase, flujo real con Playwright (móvil 390x844 y escritorio) + `build` + `lint`. Tests unitarios solo para la lógica delicada (totales, stock, consecutivo).
- **Bitácora**: capturas al cerrar cada fase; una sola pieza de TikTok al terminar la v1.

## Fases (Joss da la orden de cada una; cada fase cierra verificada, con commit y push)
0. **Cuentas y servicios:** Firebase (CLI, login en el navegador): proyecto, Firestore, Auth email/password, service account en `.env.local`, usuario admin real y usuario demo. Cloudinary (login en el navegador): claves en `.env.local`. Vercel CLI (login en el navegador). Verificación: un script lee y escribe en Firestore y sube una imagen de prueba a Cloudinary.
1. **Base y catálogo:** identidad visual de Barrio, tipos, `firebase-admin`, Cloudinary, script semilla (categorías, 12 productos con variantes y fotos, settings), catálogo (categorías, búsqueda, filtros por talla, color y precio) y ficha con variantes y stock.
2. **Carrito y pedido:** carrito en localStorage, checkout, Server Action que valida, recalcula y guarda el pedido con consecutivo (transacción), `wa.me` con el mensaje armado, página de confirmación.
3. **Acceso admin:** login con Firebase Auth, cookie de sesión, `proxy.ts`, layout del admin, resumen (pedidos de hoy, ventas del día y del mes, poco stock), credenciales demo visibles.
4. **Admin de catálogo:** CRUD de productos, variantes y stock, ocultar productos, categorías, subida firmada a Cloudinary.
5. **Admin de pedidos y configuración:** lista con filtros, detalle, estados con stock transaccional, configuración de la tienda y ruta de reinicio de la demo (protegida con `CRON_SECRET`).
6. **Despliegue:** Vercel (link, variables de entorno, cron diario, deploy), dominio autorizado en Firebase y prueba del flujo completo en producción con Playwright.
7. **Cierre:** pulido responsive, README, capturas finales, card en `../Portafolio` (con su commit y push) y pieza de bitácora preparada (se publica cuando Joss diga "sube").

## Después (v2+, fuera de v1)
Varias tiendas en la misma app (multi-tenant), pagos en línea, cupones, domicilios con zonas, notificaciones, estadísticas, otros tipos de negocio, dominio propio por tienda.

## Pendientes de configuración (necesitan login de Joss)
- Firebase: proyecto nuevo (plan gratuito) con Firestore y Auth email/password; crea la CLI, el login lo hace Joss.
- Cloudinary: cuenta gratuita; el login lo hace Joss.
- Usuario admin en Firebase Auth.
- Número de WhatsApp: de prueba en `NEXT_PUBLIC_WHATSAPP_DEMO` hasta que Joss ponga el real.
