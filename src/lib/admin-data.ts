import { connection } from "next/server";
import { getDb } from "./firebase-admin";
import { inicioDelMes, resumir } from "./resumen";
import type { Estado, Producto } from "./types";

// Lecturas del admin: directas a Firestore, sin caché, para ver siempre el dato real.
export async function getResumen() {
  await connection(); // depende de la hora actual: se calcula en cada petición
  const ahora = Date.now();
  const db = getDb();
  const [pedidos, productos] = await Promise.all([
    db.collection("orders").where("creado", ">=", inicioDelMes(ahora)).get(), // solo el mes en curso
    db.collection("products").get(),
  ]);
  return resumir(
    pedidos.docs.map((d) => d.data() as { creado: number; total: number; estado: Estado }),
    productos.docs.map((d) => d.data() as Producto),
    ahora,
  );
}
