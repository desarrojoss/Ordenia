"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-server";
import { getDb } from "@/lib/firebase-admin";
import { TRANSICIONES, accionStock } from "@/lib/pedido-estado";
import type { Estado, Pedido, Producto } from "@/lib/types";

class ErrorEstado extends Error {}
const ESTADOS_VALIDOS = new Set<string>(["nuevo", "confirmado", "enviado", "entregado", "cancelado"]);

// Cambia el estado y mueve el stock en UNA transacción: o pasan las dos cosas o ninguna.
export async function cambiarEstado(id: string, nuevo: Estado): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  if (!ESTADOS_VALIDOS.has(nuevo)) return { ok: false, error: "Estado inválido." };
  const db = getDb();
  try {
    let tocoStock = false;
    await db.runTransaction(async (tx) => {
      const ref = db.doc(`orders/${id}`);
      const doc = await tx.get(ref);
      if (!doc.exists) throw new ErrorEstado("Ese pedido ya no existe.");
      const p = doc.data() as Pedido;
      if (!TRANSICIONES[p.estado].includes(nuevo)) throw new ErrorEstado(`Un pedido ${p.estado} no puede pasar a ${nuevo}.`);

      const accion = accionStock(nuevo, !!p.stockDescontado);
      if (accion !== "nada") {
        const ids = [...new Set(p.items.map((i) => i.productoId))];
        const docs = await tx.getAll(...ids.map((x) => db.doc(`products/${x}`)));
        const productos = new Map(docs.map((d) => [d.id, d.data() as Producto | undefined]));
        const delta = accion === "descontar" ? -1 : 1;

        for (const i of p.items) {
          const prod = productos.get(i.productoId);
          const v = prod?.variantes.find((x) => x.talla === i.talla && x.color === i.color);
          if (!prod || !v) {
            // al devolver stock, si el producto o la variante ya no existen no hay nada que devolver
            if (accion === "descontar") throw new ErrorEstado(`${i.nombre} (${i.color}, ${i.talla}) ya no existe en el catálogo.`);
            continue;
          }
          if (accion === "descontar" && v.stock < i.cantidad)
            throw new ErrorEstado(`No hay stock para confirmar: de ${i.nombre} (${i.color}, ${i.talla}) quedan ${v.stock} y el pedido pide ${i.cantidad}.`);
          v.stock += delta * i.cantidad; // `variantes` es la copia leída en esta transacción, se escribe abajo
        }
        for (const [pid, prod] of productos) if (prod) tx.update(db.doc(`products/${pid}`), { variantes: prod.variantes });
        tocoStock = true;
      }
      tx.update(ref, { estado: nuevo, stockDescontado: accion === "descontar" ? true : accion === "devolver" ? false : !!p.stockDescontado });
    });
    if (tocoStock) updateTag("catalog");
    return { ok: true };
  } catch (e) {
    if (e instanceof ErrorEstado) return { ok: false, error: e.message };
    console.error("cambiarEstado", e);
    return { ok: false, error: "No pudimos cambiar el estado. Intenta de nuevo." };
  }
}
