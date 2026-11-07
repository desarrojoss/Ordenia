// Validación de la configuración de la tienda. Pura, para poder probarla.
export type EntradaAjustes = {
  nombre: string;
  logoUrl: string;
  whatsapp: string;
  envio: number;
  envioGratisDesde: number;
  bienvenida: string;
};

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** `prefijoLogo`: el logo solo puede vivir en nuestro Cloudinary (o estar vacío). */
export function validarAjustes(e: EntradaAjustes, prefijoLogo: string): { error: string } | { valor: EntradaAjustes } {
  const nombre = txt(e?.nombre, 40);
  if (nombre.length < 2) return { error: "Escribe el nombre de la tienda." };
  const whatsapp = txt(e.whatsapp, 25).replace(/\D/g, "");
  if (whatsapp.length < 10 || whatsapp.length > 15) return { error: "El WhatsApp va con indicativo y sin signos, por ejemplo 573001234567." };
  const envio = Number(e.envio);
  const gratis = Number(e.envioGratisDesde);
  if (!Number.isInteger(envio) || envio < 0 || envio > 1_000_000) return { error: "El costo de envío debe ser un entero entre 0 y 1.000.000." };
  if (!Number.isInteger(gratis) || gratis < 0 || gratis > 100_000_000) return { error: "El monto para envío gratis debe ser un entero (0 si nunca es gratis)." };
  const logoUrl = txt(e.logoUrl, 500);
  if (logoUrl && !logoUrl.startsWith(prefijoLogo)) return { error: "El logo no es válido. Vuelve a subirlo." };
  return { valor: { nombre, logoUrl, whatsapp, envio, envioGratisDesde: gratis, bienvenida: txt(e.bienvenida, 200) } };
}
