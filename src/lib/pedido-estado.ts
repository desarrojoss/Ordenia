import type { Estado } from "./types.ts";

export const ESTADOS: Estado[] = ["nuevo", "confirmado", "enviado", "entregado", "cancelado"];
export const ETIQUETA: Record<Estado, string> = { nuevo: "Nuevo", confirmado: "Confirmado", enviado: "Enviado", entregado: "Entregado", cancelado: "Cancelado" };

// nuevo → confirmado → enviado → entregado; se puede cancelar hasta antes de entregar. Entregado y cancelado son finales.
export const TRANSICIONES: Record<Estado, Estado[]> = {
  nuevo: ["confirmado", "cancelado"],
  confirmado: ["enviado", "cancelado"],
  enviado: ["entregado", "cancelado"],
  entregado: [],
  cancelado: [],
};

export type AccionStock = "descontar" | "devolver" | "nada";

/** El stock se descuenta al confirmar y se devuelve al cancelar solo si ya se había descontado. */
export function accionStock(a: Estado, descontado: boolean): AccionStock {
  if (a === "confirmado" && !descontado) return "descontar";
  if (a === "cancelado" && descontado) return "devolver";
  return "nada";
}

/** Número de WhatsApp del cliente: si es un celular colombiano de 10 dígitos (3xx…), le pone el 57. */
export function telefonoWa(tel: string) {
  const d = tel.replace(/\D/g, "");
  return d.length === 10 && d.startsWith("3") ? `57${d}` : d;
}
