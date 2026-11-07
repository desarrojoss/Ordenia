# Ordenia

Responde siempre en español. Proyecto de la marca DesarroJoss (carpeta `DesarroJoss/proyectos/Ordenia`, pero es un repo totalmente independiente).
Repo: https://github.com/desarrojoss/Ordenia (privado, rama `main`; Joss puede hacerlo público cuando quiera) · Producción: aún no (Joss despliega en Vercel).

## Qué es
Catálogo en línea que arma el pedido por WhatsApp, con panel de administración. Demo: tienda de ropa ficticia. El alcance completo y las 5 ejecuciones están en [SPEC.md](SPEC.md): es la fuente de verdad. Lo que no esté en v1 va a "Después".

## Estado (actualizar al cerrar cada ejecución)
- 2026-11-07: proyecto creado (Next.js 16 + TS + Tailwind v4 + ESLint, sin código de producto). SPEC.md escrito. **Siguiente: configurar Firebase y Cloudinary (login de Joss) y arrancar la Ejecución 1.**
- 2026-11-07: decisiones y 8 fases (0–7) alineadas con Joss en SPEC.md. Plan **aprobado**; él da la orden de cada fase. El despliegue ahora lo hago yo con Vercel CLI (fase 6).
- 2026-11-07: **Fase 0 cerrada.** Firebase `ordenia-joss` (app web, Firestore nam5, Auth email/password), usuarios admin (desarrojoss@gmail.com) y demo (demo@ordenia.app), Cloudinary (cloud g0eekwnl), Vercel CLI logueado (desarrojoss-3572). Todo en `.env.local` (gitignored). Verificado: lectura/escritura en Firestore y subida a Cloudinary. **Pendiente: número real de WhatsApp de Joss (NEXT_PUBLIC_WHATSAPP_DEMO). Siguiente: Fase 1.**
- Fases: 0 ✅ · 1 ☐ · 2 ☐ · 3 ☐ · 4 ☐ · 5 ☐ · 6 ☐ · 7 ☐

## Cómo trabajar
- Una ejecución a la vez, verificada de punta a punta (probar el flujo real, no solo compilar) antes de pasar a la siguiente. Cada versión del proyecto se hace completa, de inicio a fin; las versiones evolucionan, no se dejan a medias.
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
