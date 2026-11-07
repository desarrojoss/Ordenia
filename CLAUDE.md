# Ordenia

Responde siempre en español. Proyecto de la marca DesarroJoss (carpeta `DesarroJoss/proyectos/Ordenia`, pero es un repo totalmente independiente).
Repo: https://github.com/desarrojoss/Ordenia (privado, rama `main`) · Producción: https://ordenia-six.vercel.app (Vercel, proyecto `ordenia` del equipo `desarro-joss`; cada push a `main` despliega solo).

## Lee primero
**[DOCUMENTACION.md](DOCUMENTACION.md)** es la referencia completa y vigente (qué es, arquitectura, datos, rutas, reglas de negocio, seguridad, servicios, operación, trampas e historial). Este archivo solo trae lo que un agente necesita recordar al trabajar. Si algo se contradice, manda DOCUMENTACION.md.

## Estado
- **v1 completa (fases 0–7) y en producción** desde 2026-11-07. Card ya en el Portafolio. Su pieza de bitácora (Fin de semana 1) se publicó en TikTok el 2026-11-07 (registro y lista de lo ya cubierto en `../../contenido/historial.md`).
- Una v2 solo si Joss la pide. Pendientes y trampas: DOCUMENTACION.md §15 y §18.

## Cómo trabajar
- Una fase/ejecución a la vez, verificada de punta a punta (probar el flujo real con Playwright, no solo compilar) antes de pasar a la siguiente. Cada versión se hace completa, de inicio a fin.
- Antes de escribir código lee `AGENTS.md` y la guía correspondiente en `node_modules/next/dist/docs/`: Next 16.4 tiene cambios (`proxy.ts`, Cache Components, `updateTag`, `PageProps<>`).
- Acceso a Firestore solo por Admin SDK en el servidor. Toda Server Action del admin empieza con `requireAdmin()`. Los precios, el stock y los totales se calculan en el servidor.
- Con Cache Components: lo dinámico va detrás de `<Suspense>`; las lecturas del admin llevan `await connection()`; tras una acción exitosa, resetear los estados del formulario (Next conserva el estado de páginas visitadas).
- Mobile-first: la mayoría de clientes llega desde WhatsApp en el celular. Objetivos táctiles ≥ 44 px (clase `toque`).
- **Git:** los commits salen como `desarrojoss <322189278+desarrojoss@users.noreply.github.com>` (el `includeIf` del git global lo aplica dentro de `proyectos/`). Vercel **bloquea** los deploys de otros autores. Si `git push` se cuelga (Git Credential Manager), usa el acceso de `gh` (comando en DOCUMENTACION.md §15 y en el CLAUDE.md raíz).
- Commits pequeños en español, push a `origin main` al cerrar cada fase. El despliegue lo hace el agente (Joss solo inicia sesión cuando hace falta).
- Nunca commitear `.env.local`, service accounts ni claves. Las credenciales no pasan por el chat. Variables documentadas en `.env.local.example`.
- Al cerrar un cambio relevante: actualizar DOCUMENTACION.md (y la card en `../Portafolio` si cambia lo que muestra).

## Relación con DesarroJoss
La fábrica de contenido vive en la carpeta padre (`../../`). Capturas reales: `node ../../fabrica/render.mjs <url> captura.png` (móvil: `... captura.png 0 390 844`). Las piezas de proyectos se crean solo cuando Joss las pide y se publican en fin de semana.
