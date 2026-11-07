# Ordenia

Responde siempre en español. Proyecto de la marca DesarroJoss (carpeta `DesarroJoss/proyectos/Ordenia`, pero es un repo totalmente independiente).
Repo: https://github.com/desarrojoss/Ordenia (privado, rama `main`; Joss puede hacerlo público cuando quiera) · Producción: aún no (Joss despliega en Vercel).

## Qué es
Catálogo en línea que arma el pedido por WhatsApp, con panel de administración. Demo: tienda de ropa ficticia. El alcance completo y las 5 ejecuciones están en [SPEC.md](SPEC.md): es la fuente de verdad. Lo que no esté en v1 va a "Después".

## Estado (actualizar al cerrar cada ejecución)
- 2026-11-07: proyecto creado (Next.js 16 + TS + Tailwind v4 + ESLint, sin código de producto). SPEC.md escrito. **Siguiente: configurar Firebase y Cloudinary (login de Joss) y arrancar la Ejecución 1.**
- Ejecuciones: 1 ☐ · 2 ☐ · 3 ☐ · 4 ☐ · 5 ☐

## Cómo trabajar
- Una ejecución a la vez, verificada de punta a punta (probar el flujo real, no solo compilar) antes de pasar a la siguiente. Cada versión del proyecto se hace completa, de inicio a fin; las versiones evolucionan, no se dejan a medias.
- Antes de escribir código lee `AGENTS.md` y la guía correspondiente en `node_modules/next/dist/docs/`: esta versión de Next (16.4) tiene cambios (ej. el "middleware" se llama `proxy.ts`).
- Mismo patrón que Quotia para Firebase Admin, auth con cookie de sesión y `proxy.ts`: copia el enfoque leyendo `../Quotia/src/lib/firebase-admin.ts`, `../Quotia/src/lib/auth-server.ts` y `../Quotia/src/proxy.ts` (no importes desde Quotia, son proyectos independientes).
- Acceso a Firestore solo por Admin SDK en el servidor. Cloudinary con subida firmada desde el servidor.
- Mobile-first: la mayoría de clientes llega desde WhatsApp en el celular.
- Commits pequeños en español, push a `origin main`. No desplegar: Joss despliega en Vercel.
- Nunca commitear `.env.local`, service accounts ni claves. Variables documentadas en `.env.local.example`.

## Configuración pendiente (necesita el login de Joss)
1. **Firebase**: instalar `firebase-tools`, `firebase login` (abrir el navegador, Joss inicia sesión), crear proyecto nuevo `ordenia-...` (plan gratuito), app web, Firestore, y activar Auth email/password (si requiere clic en la consola, hacerlo con Playwright usando el Chrome de `../../.perfil` o pedirle a Joss). Generar la service account y guardarla en `.env.local` (base64). Joss crea el usuario admin en Firebase Auth.
2. **Cloudinary**: cuenta gratuita (Joss inicia sesión); copiar cloud name, API key y secret a `.env.local`.
3. **WhatsApp de prueba** en `NEXT_PUBLIC_WHATSAPP_DEMO` (el real lo pone Joss cuando quiera).
Las credenciales nunca pasan por el chat ni por archivos versionados.

## Relación con DesarroJoss
La fábrica de contenido vive en la carpeta padre (`../../`). Cuando se cierre una ejecución relevante (o la v1): capturas reales con `node ../../fabrica/render.mjs http://localhost:3000 captura.png` (en móvil: `... captura.png 0 390 844`) para el contenido de bitácora, y actualizar la card en `../Portafolio` (título, descripción, stack, estado, demo, repo, imagen 1200x630).
