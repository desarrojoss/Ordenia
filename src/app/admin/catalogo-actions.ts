"use server";

import { v2 as cloudinary } from "cloudinary";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-server";
import { getDb } from "@/lib/firebase-admin";
import { type EntradaProducto, skuDe, slugificar, validarProducto } from "@/lib/producto-form";
import type { Categoria, Producto } from "@/lib/types";

// Toda acción del admin se puede llamar directo desde fuera: cada una verifica la sesión por su cuenta.
type Res<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const refrescar = () => updateTag("catalog");

/** Firma para subir una imagen directo desde el navegador a Cloudinary (el secreto nunca sale del servidor). */
export async function firmarSubida(destino: "productos" | "tienda" = "productos") {
  await requireAdmin();
  const folder = destino === "tienda" ? "ordenia/tienda" : "ordenia/productos";
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, process.env.CLOUDINARY_API_SECRET!);
  return { cloudName: process.env.CLOUDINARY_CLOUD_NAME!, apiKey: process.env.CLOUDINARY_API_KEY!, timestamp, folder, signature };
}

export async function guardarProducto(id: string | null, entrada: EntradaProducto): Promise<Res<{ id: string }>> {
  await requireAdmin();
  const db = getDb();
  const categorias = (await db.collection("categories").get()).docs.map((d) => d.id);
  const v = validarProducto(entrada, categorias, `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`);
  if ("error" in v) return { ok: false, error: v.error };
  const p = v.valor;

  let slug = id;
  if (!slug) {
    const base = slugificar(p.nombre) || "producto";
    slug = base;
    for (let n = 2; (await db.doc(`products/${slug}`).get()).exists; n++) slug = `${base}-${n}`;
  } else if (!(await db.doc(`products/${slug}`).get()).exists) {
    return { ok: false, error: "Ese producto ya no existe." };
  }

  const datos = { ...p, variantes: p.variantes.map((x) => ({ ...x, sku: skuDe(slug, x.color, x.talla) })) };
  if (id) await db.doc(`products/${slug}`).update(datos);
  else await db.doc(`products/${slug}`).set({ ...datos, id: slug, slug, creado: Date.now() });
  refrescar();
  return { ok: true, id: slug };
}

export async function alternarActivo(id: string): Promise<Res> {
  await requireAdmin();
  const ref = getDb().doc(`products/${id}`);
  const d = await ref.get();
  if (!d.exists) return { ok: false, error: "Ese producto ya no existe." };
  await ref.update({ activo: !(d.data() as Producto).activo });
  refrescar();
  return { ok: true };
}

// Los pedidos guardan una copia del producto (nombre, precio, foto), así que borrar no los rompe.
export async function eliminarProducto(id: string): Promise<Res> {
  await requireAdmin();
  await getDb().doc(`products/${id}`).delete();
  refrescar();
  return { ok: true };
}

export async function crearCategoria(nombre: string): Promise<Res> {
  await requireAdmin();
  const n = String(nombre ?? "").trim().slice(0, 40);
  if (n.length < 2) return { ok: false, error: "Escribe el nombre de la categoría." };
  const db = getDb();
  let slug = slugificar(n) || "categoria";
  const base = slug;
  for (let i = 2; (await db.doc(`categories/${slug}`).get()).exists; i++) slug = `${base}-${i}`;
  const todas = (await db.collection("categories").get()).docs.map((d) => (d.data() as Categoria).orden);
  await db.doc(`categories/${slug}`).set({ id: slug, nombre: n, slug, orden: Math.max(0, ...todas) + 1 } satisfies Categoria);
  refrescar();
  return { ok: true };
}

export async function actualizarCategoria(id: string, nombre: string, orden: number): Promise<Res> {
  await requireAdmin();
  const n = String(nombre ?? "").trim().slice(0, 40);
  if (n.length < 2) return { ok: false, error: "Escribe el nombre de la categoría." };
  if (!Number.isInteger(Number(orden)) || Number(orden) < 0 || Number(orden) > 999) return { ok: false, error: "El orden debe ser un número entre 0 y 999." };
  const ref = getDb().doc(`categories/${id}`);
  if (!(await ref.get()).exists) return { ok: false, error: "Esa categoría ya no existe." };
  await ref.update({ nombre: n, orden: Number(orden) });
  refrescar();
  return { ok: true };
}

export async function eliminarCategoria(id: string): Promise<Res> {
  await requireAdmin();
  const db = getDb();
  const usados = await db.collection("products").where("categoriaId", "==", id).count().get();
  if (usados.data().count > 0) return { ok: false, error: `No se puede borrar: ${usados.data().count} producto(s) la usan. Muévelos a otra categoría primero.` };
  await db.doc(`categories/${id}`).delete();
  refrescar();
  return { ok: true };
}
