import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./firebase-admin";
import type { Ajustes, Categoria, Producto } from "./types";

// Lecturas del catálogo: cacheadas (Cache Components) y etiquetadas para que el admin las invalide al editar.
export async function getCategorias(): Promise<Categoria[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const snap = await getDb().collection("categories").orderBy("orden").get();
  return snap.docs.map((d) => d.data() as Categoria);
}

export async function getProductos(): Promise<Producto[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const snap = await getDb().collection("products").where("activo", "==", true).get();
  return snap.docs.map((d) => d.data() as Producto);
}

export async function getProducto(slug: string): Promise<Producto | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const d = await getDb().doc(`products/${slug}`).get();
  const p = d.data() as Producto | undefined;
  return p?.activo ? p : null;
}

export async function getAjustes(): Promise<Ajustes> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  return (await getDb().doc("settings/store").get()).data() as Ajustes;
}
