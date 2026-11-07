# Ordenia

Catálogo en línea que arma el pedido por WhatsApp, con panel de administración para el dueño del negocio.

El cliente entra a un link, elige prendas (talla y color), llena sus datos y envía. Al negocio le llega un mensaje de WhatsApp **ya armado** (prendas, variantes, cantidades, envío, total y datos de entrega) y el pedido queda guardado con número consecutivo en un panel donde se confirma, se envía y se entrega. Sin pasarela de pago: se paga por transferencia o contra entrega.

**Demo en vivo:** https://ordenia-six.vercel.app · panel en `/admin/login` (las credenciales de prueba se ven ahí; la demo se reinicia cada noche).

La demo es una tienda de ropa ficticia, **Barrio**. Ordenia es la base: el nombre, logo, WhatsApp, envío y catálogo se cambian desde el panel.

## Qué hace

**Cliente (móvil primero)**
- Catálogo con categorías, búsqueda y filtros por talla, color y precio. Los filtros viven en la URL (formulario GET, sin JavaScript).
- Ficha de producto con fotos, selector de color y talla, y stock en vivo ("Disponible", "Quedan 3", "Agotado").
- Carrito que se conserva al recargar, checkout y confirmación. Al enviar se abre WhatsApp con el pedido armado.

**Dueño (panel con login)**
- Resumen: pedidos de hoy, por confirmar, ventas del día y del mes, productos con poco stock.
- Productos: crear, editar, ocultar y borrar; variantes (talla y color) con su stock; fotos subidas a Cloudinary.
- Categorías: crear, renombrar, ordenar y borrar.
- Pedidos: filtro por estado y detalle. Flujo `nuevo → confirmado → enviado → entregado`, cancelable antes de entregar. Confirmar descuenta el stock y cancelar lo devuelve, en una sola transacción.
- Configuración: nombre, logo, mensaje de bienvenida, WhatsApp, costo de envío y envío gratis desde cierto monto.

## Stack

| Capa | Tecnología |
|---|---|
| App | Next.js 16 (App Router, Server Actions, Cache Components) + TypeScript |
| Estilos | Tailwind CSS v4 |
| Datos | Firebase Firestore, **solo por Admin SDK en el servidor** (sin SDK en el cliente, sin reglas públicas) |
| Auth del panel | Firebase Auth (correo y contraseña) + cookie de sesión verificada en el servidor |
| Imágenes | Cloudinary, subida firmada desde el servidor y directa desde el navegador |
| Despliegue | Vercel |

## Decisiones que importan

- **El servidor no confía en el cliente.** Al crear un pedido se leen precios, stock y envío desde Firestore y se recalculan; un precio manipulado en el navegador se ignora. El número consecutivo se reserva en la misma transacción.
- **El stock se mueve al confirmar, no al pedir.** Un pedido nuevo no reserva nada (evita que pedidos falsos bloqueen stock). Confirmar descuenta, y falla con un aviso si no alcanza. Cancelar un pedido ya confirmado lo devuelve.
- **El registro abierto de Firebase Auth no se puede apagar sin facturación**, así que cualquiera con la API key pública podría crear un usuario. Por eso el panel solo deja entrar a los correos de `ADMIN_EMAIL` y `DEMO_EMAIL`.
- **Demo pública sin riesgo.** El usuario demo no puede cambiar el WhatsApp que recibe los pedidos, y un cron diario restablece catálogo, ajustes, stock y pedidos desde la semilla.
- **Lecturas del catálogo cacheadas** (`use cache` + etiquetas): lo que cambia el admin se ve de inmediato en la tienda.

## Correrlo en local

```bash
npm install
cp .env.local.example .env.local   # completa con tus credenciales (ver abajo)
npm run seed                        # carga categorías, 14 productos con fotos y ajustes
npm run dev
```

Abre http://localhost:3000 · panel en http://localhost:3000/admin/login

### Variables de entorno (`.env.local`)

| Variable | Para qué |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT_BASE64` | Service account de Firebase en base64 |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | API key web de Firebase (solo para validar correo y contraseña en el login) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Imágenes |
| `ADMIN_EMAIL` | Correo del dueño (único con acceso completo) |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Usuario de la demo pública (la clave se muestra en el login) |
| `CRON_SECRET` | Protege `/api/cron/reset-demo`; Vercel lo manda como `Bearer` |
| `NEXT_PUBLIC_WHATSAPP_DEMO` | WhatsApp que usa la semilla y el reinicio de la demo |

Los usuarios se crean en Firebase Auth (correo y contraseña) y sus correos van en `ADMIN_EMAIL` / `DEMO_EMAIL`.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build y servidor de producción |
| `npm run lint` | ESLint |
| `npm test` | Pruebas de la lógica delicada (filtros, totales, mensaje de WhatsApp, estados y stock, resumen, validaciones) |
| `npm run seed` | Sube las fotos a Cloudinary y escribe la tienda demo en Firestore (se puede repetir) |

## Estructura

```
src/app/(tienda)/   catálogo, producto, carrito, checkout, pedido
src/app/admin/      login, panel (resumen, productos, categorías, pedidos, configuración) y sus acciones
src/app/api/cron/   reinicio diario de la demo
src/lib/            lógica pura y probada (filtros, totales, whatsapp, estados, validaciones) + acceso a datos
src/components/     componentes de la tienda y del panel
scripts/            semilla de la tienda demo
```

**Documentación completa** (arquitectura, datos, reglas de negocio, seguridad, operación, trampas e historial): [DOCUMENTACION.md](DOCUMENTACION.md). El alcance original está en [SPEC.md](SPEC.md).

## Después (fuera de esta versión)

Varias tiendas en la misma app, pagos en línea, cupones, envío por zonas, notificaciones, estadísticas, otros tipos de negocio y dominio propio por tienda.
