import { precio } from "./format.ts";
import type { Pedido } from "./types.ts";

export const numeroPedido = (n: number) => `#${String(n).padStart(4, "0")}`;

export function mensajePedido(p: Pedido, tienda: string): string {
  const lineas = p.items.map((i) => `• ${i.cantidad} × ${i.nombre} (${i.color}, talla ${i.talla}) — ${precio(i.precio * i.cantidad)}`);
  const c = p.cliente;
  return [
    `*Pedido ${numeroPedido(p.numero)} · ${tienda}*`,
    "Hola, quiero confirmar este pedido:",
    "",
    ...lineas,
    "",
    `Subtotal: ${precio(p.subtotal)}`,
    `Envío: ${p.envio === 0 ? "Gratis" : precio(p.envio)}`,
    `*Total: ${precio(p.total)}*`,
    "",
    "*Mis datos*",
    `Nombre: ${c.nombre}`,
    `Teléfono: ${c.telefono}`,
    `Ciudad: ${c.ciudad}`,
    `Dirección: ${c.direccion}`,
    ...(c.nota ? [`Nota: ${c.nota}`] : []),
    `Pago: ${p.pago === "transferencia" ? "Transferencia" : "Contra entrega"}`,
  ].join("\n");
}

export const urlWhatsApp = (numero: string, texto: string) => `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
