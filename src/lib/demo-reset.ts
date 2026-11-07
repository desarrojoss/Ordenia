import { v2 as cloudinary } from "cloudinary";
import { categorias as cats, productos as prods, settings } from "../../scripts/seed-data.mjs";
import { getDb } from "./firebase-admin";

// scripts/seed-data.mjs es JS plano: se le da forma aquí
type Semilla = { id: string; slug: string; fotoIds: string[] } & Record<string, unknown>;
const categorias = cats as unknown as ({ id: string } & Record<string, unknown>)[];
const productos = prods as unknown as Semilla[];

// Deja la tienda demo como al principio: catálogo, ajustes, sin pedidos y con el contador en 0.
// Las fotos de la semilla ya viven en Cloudinary (las sube scripts/seed.mjs); aquí solo se arma su URL.
export async function reiniciarDemo() {
  const db = getDb();
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const url = (slug: string, i: number) => `https://res.cloudinary.com/${cloud}/image/upload/ordenia/productos/${slug}-${i + 1}.jpg`;

  await db.recursiveDelete(db.collection("orders"));

  const batch = db.batch();
  for (const c of categorias) batch.set(db.doc(`categories/${c.id}`), c);
  for (const p of productos) {
    const { fotoIds, ...resto } = p;
    batch.set(db.doc(`products/${p.id}`), { ...resto, fotos: fotoIds.map((_, i) => url(p.slug, i)) });
  }
  batch.set(db.doc("settings/store"), settings);
  batch.set(db.doc("counters/orders"), { ultimo: 0 });
  for (const [col, ids] of [["categories", categorias.map((c) => c.id)], ["products", productos.map((p) => p.id)]] as const) {
    for (const d of (await db.collection(col).get()).docs) if (!ids.includes(d.id)) batch.delete(d.ref);
  }
  await batch.commit();

  return { fotosBorradas: await limpiarFotos(productos.flatMap((p) => p.fotoIds.map((_, i) => `ordenia/productos/${p.slug}-${i + 1}`))) };
}

// Borra de Cloudinary lo que subieron los visitantes de la demo (logos y fotos de productos que no son de la semilla).
async function limpiarFotos(conservar: string[]) {
  cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
  const guardar = new Set(conservar);
  let borradas = 0;
  try {
    for (const prefix of ["ordenia/productos/", "ordenia/tienda/"]) {
      const r = await cloudinary.api.resources({ type: "upload", prefix, max_results: 500 });
      const sobran = (r.resources as { public_id: string }[]).map((x) => x.public_id).filter((id) => !guardar.has(id));
      for (let i = 0; i < sobran.length; i += 100) await cloudinary.api.delete_resources(sobran.slice(i, i + 100));
      borradas += sobran.length;
    }
  } catch (e) {
    console.error("limpiarFotos", e); // la limpieza de fotos es secundaria: no tumba el reinicio
  }
  return borradas;
}
