import { connection } from "next/server";
import { getDb } from "./firebase-admin";
import { inicioDelMes, resumir } from "./resumen";
import type { Ajustes, Categoria, Estado, Pedido, Producto } from "./types";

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

export async function getProductosAdmin(): Promise<Producto[]> {
  await connection();
  const snap = await getDb().collection("products").get();
  return snap.docs.map((d) => d.data() as Producto).sort((a, b) => b.creado - a.creado);
}

export async function getProductoAdmin(id: string): Promise<Producto | null> {
  await connection();
  const d = await getDb().doc(`products/${id}`).get();
  return d.exists ? (d.data() as Producto) : null;
}

export async function getCategoriasAdmin(): Promise<Categoria[]> {
  await connection();
  const snap = await getDb().collection("categories").orderBy("orden").get();
  return snap.docs.map((d) => d.data() as Categoria);
}

export async function getPedidosAdmin(): Promise<Pedido[]> {
  await connection();
  const snap = await getDb().collection("orders").orderBy("creado", "desc").limit(300).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Pedido);
}

export async function getPedidoAdmin(id: string): Promise<Pedido | null> {
  await connection();
  const d = await getDb().doc(`orders/${id}`).get();
  return d.exists ? ({ id: d.id, ...d.data() } as Pedido) : null;
}

export async function getAjustesAdmin(): Promise<Ajustes> {
  await connection();
  return (await getDb().doc("settings/store").get()).data() as Ajustes;
}
