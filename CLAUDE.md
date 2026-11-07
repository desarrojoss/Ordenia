# Ordenia

Responde siempre en español. Proyecto de la marca DesarroJoss (carpeta `DesarroJoss/proyectos/Ordenia`, pero es un repo totalmente independiente).
Repo: https://github.com/desarrojoss/Ordenia (privado, rama `main`; Joss puede hacerlo público cuando quiera) · Producción: aún no (lo despliego yo con Vercel CLI en la fase 6).

## Qué es
Catálogo en línea que arma el pedido por WhatsApp, con panel de administración. Demo: tienda de ropa ficticia. El alcance, las decisiones y las 8 fases (0–7) están en [SPEC.md](SPEC.md): es la fuente de verdad. Lo que no esté en v1 va a "Después".

## Estado (actualizar al cerrar cada fase)
- 2026-11-07: proyecto creado (Next.js 16 + TS + Tailwind v4 + ESLint). SPEC.md escrito.
- 2026-11-07: decisiones y 8 fases (0–7) alineadas con Joss en SPEC.md. Plan **aprobado**; él da la orden de cada fase. El despliegue ahora lo hago yo con Vercel CLI (fase 6).
- 2026-11-07: **Fase 0 cerrada.** Firebase `ordenia-joss` (app web, Firestore nam5, Auth email/password), usuarios admin (desarrojoss@gmail.com) y demo (demo@ordenia.app), Cloudinary (cloud g0eekwnl), Vercel CLI logueado (desarrojoss-3572). Todo en `.env.local` (gitignored). Verificado: lectura/escritura en Firestore y subida a Cloudinary. WhatsApp demo ya en `.env.local`.
- 2026-11-07: **Fase 1 cerrada.** Tienda Barrio (estilo urbano: Archivo Black + Space Grotesk, bordes gruesos). Semilla: `npm run seed` (6 categorías, 14 productos, fotos StockSnap CC0 en Cloudinary). Catálogo con búsqueda, categorías y filtros (talla, color, precio, orden) por URL con formulario GET sin JS; ficha con carrusel y selector de variante con stock. Lecturas con `use cache` + tag `catalog`/`settings`. Verificado con Playwright (móvil 390 y escritorio 1280: 20 comprobaciones), build, lint y `npm test`. Capturas en `capturas/`. La ficha aún no tiene botón de carrito (fase 2).
- 2026-11-07: **Fase 2 cerrada.** Carrito en localStorage (`src/lib/carrito-store.ts`, solo para mostrar), `/carrito`, `/checkout`, Server Action `crearPedido` (`src/app/checkout/actions.ts`): valida, recalcula precio/envío/total desde Firestore y reserva el consecutivo en una sola transacción; NO descuenta stock (eso es al confirmar, fase 5). Confirmación `/pedido/[id]` abre `wa.me` (mensaje en `src/lib/whatsapp.ts`, número de `settings/store`) una sola vez. Verificado con Playwright (móvil y escritorio): flujo completo, mensaje de WhatsApp, persistencia del carrito, rechazo de sobre-stock, precio manipulado ignorado, 5 pedidos simultáneos con números únicos. Los pedidos de prueba se borraron y el contador volvió a 0.
- 2026-11-07: **Fase 3 cerrada.** Rutas separadas en grupos: `(tienda)` (con Header/Footer) y `admin`. Login por Server Action (`src/app/admin/actions.ts`): valida contra Firebase Auth REST, crea cookie de sesión `admin_session` (5 días, httpOnly). `src/proxy.ts` hace el chequeo rápido de cookie; `requireAdmin()` (`src/lib/auth-server.ts`) la verifica de verdad y exige que el correo esté en ADMIN_EMAIL/DEMO_EMAIL (el registro abierto de Firebase Auth no se puede apagar sin facturación, así que sin esa lista cualquiera con la API key pública entraría). Layout `admin/(panel)` con Suspense, banner de demo y resumen (`src/lib/resumen.ts` + `admin-data.ts`: pedidos de hoy, ventas del día/mes en hora de Colombia, por confirmar, poco stock ≤3). Login muestra credenciales demo. Las secciones Productos/Categorías/Pedidos/Configuración aparecen deshabilitadas en el menú (poner `listo: true` en `admin-shell.tsx` al construirlas). Verificado con Playwright: protección, cookie falsa, contraseña mala, intruso registrado, demo, dueño, salir, resumen con pedidos de prueba (borrados).
- Fases: 0 ✅ · 1 ✅ · 2 ✅ · 3 ✅ · 4 ☐ · 5 ☐ · 6 ☐ · 7 ☐

## Cómo trabajar
- Una fase a la vez, verificada de punta a punta (probar el flujo real, no solo compilar) antes de pasar a la siguiente. Cada versión del proyecto se hace completa, de inicio a fin; las versiones evolucionan, no se dejan a medias.
- Antes de escribir código lee `AGENTS.md` y la guía correspondiente en `node_modules/next/dist/docs/`: esta versión de Next (16.4) tiene cambios (ej. el "middleware" se llama `proxy.ts`).
- Mismo patrón que Quotia para Firebase Admin, auth con cookie de sesión y `proxy.ts`: copia el enfoque leyendo `../Quotia/src/lib/firebase-admin.ts`, `../Quotia/src/lib/auth-server.ts` y `../Quotia/src/proxy.ts` (no importes desde Quotia, son proyectos independientes).
- Acceso a Firestore solo por Admin SDK en el servidor. Cloudinary con subida firmada desde el servidor.
- Mobile-first: la mayoría de clientes llega desde WhatsApp en el celular.
- Commits pequeños en español, push a `origin main` al cerrar cada fase. El despliegue (fase 6) lo hago yo con Vercel CLI; Joss solo inicia sesión.
- Nunca commitear `.env.local`, service accounts ni claves. Variables documentadas en `.env.local.example`.

## Configuración pendiente (necesita el login de Joss)
1. **Firebase**: instalar `firebase-tools`, `firebase login` (abrir el navegador, Joss inicia sesión), crear proyecto nuevo `ordenia-...` (plan gratuito), app web, Firestore, y activar Auth email/password (si requiere clic en la consola, hacerlo con Playwright usando el Chrome de `../../.perfil` o pedirle a Joss). Generar la service account y guardarla en `.env.local` (base64). Joss crea el usuario admin en Firebase Auth.
2. **Cloudinary**: cuenta gratuita (Joss inicia sesión); copiar cloud name, API key y secret a `.env.local`.
3. **WhatsApp de prueba** en `NEXT_PUBLIC_WHATSAPP_DEMO` (el real lo pone Joss cuando quiera).
Las credenciales nunca pasan por el chat ni por archivos versionados.

## Relación con DesarroJoss
La fábrica de contenido vive en la carpeta padre (`../../`). Cuando se cierre una ejecución relevante (o la v1): capturas reales con `node ../../fabrica/render.mjs http://localhost:3000 captura.png` (en móvil: `... captura.png 0 390 844`) para el contenido de bitácora, y actualizar la card en `../Portafolio` (título, descripción, stack, estado, demo, repo, imagen 1200x630).
