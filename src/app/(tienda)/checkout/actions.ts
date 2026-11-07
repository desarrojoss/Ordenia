"use server";

import { FieldValue } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebase-admin";
import { calcularTotales } from "@/lib/totales";
import type { Ajustes, ItemPedido, Pago, Producto } from "@/lib/types";

export type EntradaPedido = {
  items: { productoId: string; talla: string; color: string; cantidad: number }[];
  cliente: { nombre: string; telefono: string; ciudad: string; direccion: string; nota: string };
  pago: Pago;
  web?: string; // honeypot: los bots lo llenan, las personas no lo ven
};
export type ResultadoPedido = { ok: true; id: string } | { ok: false; error: string };

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

class ErrorPedido extends Error {}

// Nada del cliente se cree: precios, stock y envío se leen y recalculan aquí, dentro de una transacción
// que además reserva el número consecutivo.
export async function crearPedido(entrada: EntradaPedido): Promise<ResultadoPedido> {
  const c = {
    nombre: texto(entrada?.cliente?.nombre, 80),
    telefono: texto(entrada?.cliente?.telefono, 20),
    ciudad: texto(entrada?.cliente?.ciudad, 60),
    direccion: texto(entrada?.cliente?.direccion, 160),
    nota: texto(entrada?.cliente?.nota, 300),
  };
  const digitos = c.telefono.replace(/\D/g, "");
  if (c.nombre.length < 2) return { ok: false, error: "Escribe tu nombre." };
  if (digitos.length < 7 || digitos.length > 15) return { ok: false, error: "Escribe un teléfono válido." };
  if (c.ciudad.length < 2) return { ok: false, error: "Escribe tu ciudad." };
  if (c.direccion.length < 5) return { ok: false, error: "Escribe tu dirección completa." };
  if (entrada.pago !== "transferencia" && entrada.pago !== "contraentrega") return { ok: false, error: "Elige cómo vas a pagar." };
  if (entrada.web) return { ok: false, error: "No pudimos crear el pedido." };

  // une líneas repetidas y valida cantidades
  const pedidas = new Map<string, { productoId: string; talla: string; color: string; cantidad: number }>();
  for (const i of Array.isArray(entrada.items) ? entrada.items.slice(0, 40) : []) {
    const cantidad = Number(i?.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 50) return { ok: false, error: "Hay una cantidad inválida en tu carrito." };
    const k = `${i.productoId}|${i.talla}|${i.color}`;
    pedidas.set(k, { productoId: texto(i.productoId, 80), talla: texto(i.talla, 20), color: texto(i.color, 30), cantidad: (pedidas.get(k)?.cantidad ?? 0) + cantidad });
  }
  if (pedidas.size === 0) return { ok: false, error: "Tu carrito está vacío." };

  const db = getDb();
  try {
    const id = await db.runTransaction(async (tx) => {
      const ids = [...new Set([...pedidas.values()].map((p) => p.productoId))];
      const refs = ids.map((id) => db.doc(`products/${id}`));
      const contador = db.doc("counters/orders");
      const [ajustesDoc, contadorDoc, ...productosDocs] = await tx.getAll(db.doc("settings/store"), contador, ...refs);
      const ajustes = ajustesDoc.data() as Ajustes;
      const productos = new Map(productosDocs.map((d) => [d.id, d.data() as Producto | undefined]));

      const items: ItemPedido[] = [];
      for (const p of pedidas.values()) {
        const prod = productos.get(p.productoId);
        if (!prod?.activo) throw new ErrorPedido("Uno de los productos de tu carrito ya no está disponible.");
        const v = prod.variantes.find((x) => x.talla === p.talla && x.color === p.color);
        if (!v) throw new ErrorPedido(`${prod.nombre} ya no viene en ${p.color}, talla ${p.talla}.`);
        if (v.stock < p.cantidad)
          throw new ErrorPedido(v.stock === 0 ? `${prod.nombre} (${p.color}, ${p.talla}) se agotó.` : `De ${prod.nombre} (${p.color}, ${p.talla}) solo quedan ${v.stock}.`);
        items.push({ productoId: prod.id, nombre: prod.nombre, talla: p.talla, color: p.color, cantidad: p.cantidad, precio: prod.precio, foto: prod.fotos[0] ?? "" });
      }

      const { subtotal, envio, total } = calcularTotales(items, ajustes.envio, ajustes.envioGratisDesde);
      const numero = ((contadorDoc.data()?.ultimo as number | undefined) ?? 0) + 1;
      const ref = db.collection("orders").doc();
      tx.set(contador, { ultimo: FieldValue.increment(1) }, { merge: true });
      tx.set(ref, { numero, cliente: c, items, subtotal, envio, total, pago: entrada.pago, estado: "nuevo", creado: Date.now() });
      return ref.id;
    });
    return { ok: true, id };
  } catch (e) {
    if (e instanceof ErrorPedido) return { ok: false, error: e.message };
    console.error("crearPedido", e);
    return { ok: false, error: "No pudimos guardar tu pedido. Intenta de nuevo en un momento." };
  }
}
