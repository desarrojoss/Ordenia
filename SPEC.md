# Ordenia — especificación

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

## Ejecuciones (cada una verificada de punta a punta antes de pasar a la siguiente)
1. **Base y catálogo:** tipos, Firebase Admin, datos semilla de la tienda demo, catálogo (categorías, búsqueda, filtros) y ficha con variantes.
2. **Carrito y pedido:** carrito, checkout, pedido guardado con número consecutivo, mensaje de WhatsApp, confirmación.
3. **Acceso admin:** Firebase Auth, cookie de sesión, protección de rutas, layout admin y resumen.
4. **Admin de catálogo:** CRUD de productos, variantes y stock, categorías, subida de imágenes a Cloudinary.
5. **Admin de pedidos y cierre:** pedidos con estados y stock, configuración de la tienda, pulido responsive, README, capturas, card en el Portafolio.

## Después (v2+, fuera de v1)
Varias tiendas en la misma app (multi-tenant), pagos en línea, cupones, domicilios con zonas, notificaciones, estadísticas, otros tipos de negocio, dominio propio por tienda.

## Pendientes de configuración (necesitan login de Joss)
- Firebase: proyecto nuevo (plan gratuito) con Firestore y Auth email/password; crea la CLI, el login lo hace Joss.
- Cloudinary: cuenta gratuita; el login lo hace Joss.
- Usuario admin en Firebase Auth.
- Número de WhatsApp: de prueba en `NEXT_PUBLIC_WHATSAPP_DEMO` hasta que Joss ponga el real.
