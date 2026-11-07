// Carga la tienda demo: sube fotos a Cloudinary y escribe categorías, productos y ajustes en Firestore.
// Uso: node scripts/seed.mjs   (idempotente: se puede repetir)
import fs from "node:fs";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { v2 as cloudinary } from "cloudinary";
import { categorias, productos, settings } from "./seed-data.mjs";

for (const l of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
}
const sa = JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, "base64").toString());
const app = getApps()[0] ?? initializeApp({ credential: cert({ projectId: sa.project_id, clientEmail: sa.client_email, privateKey: sa.private_key }) });
const db = getFirestore(app);
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });

const subir = async (slug, id, i) =>
  (await cloudinary.uploader.upload(`https://cdn.stocksnap.io/img-thumbs/960w/${id}.jpg`, {
    folder: "ordenia/productos", public_id: `${slug}-${i + 1}`, overwrite: true,
  })).secure_url;

const batch = db.batch();
for (const c of categorias) batch.set(db.doc(`categories/${c.id}`), c);
for (const p of productos) {
  const { fotoIds, ...resto } = p;
  const fotos = await Promise.all(fotoIds.map((id, i) => subir(p.slug, id, i)));
  batch.set(db.doc(`products/${p.id}`), { ...resto, fotos });
  console.log("ok", p.slug, fotos.length, "fotos");
}
batch.set(db.doc("settings/store"), settings);
batch.set(db.doc("counters/orders"), { ultimo: 0 }, { merge: true });

// borra lo que ya no esté en la semilla
for (const [col, ids] of [["categories", categorias.map((c) => c.id)], ["products", productos.map((p) => p.id)]]) {
  for (const d of (await db.collection(col).get()).docs) if (!ids.includes(d.id)) batch.delete(d.ref);
}
await batch.commit();
console.log("semilla lista:", categorias.length, "categorías,", productos.length, "productos");
