// Validación y utilidades del formulario de productos. Pura (sin Firebase) para poder probarla.
export type VarianteEntrada = { talla: string; color: string; stock: number };
export type EntradaProducto = {
  nombre: string;
  descripcion: string;
  categoriaId: string;
  precio: number;
  activo: boolean;
  fotos: string[];
  variantes: VarianteEntrada[];
};

export const slugificar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export const skuDe = (slug: string, color: string, talla: string) =>
  `${slug}-${color}-${talla}`.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** `prefijoFotos`: solo se aceptan imágenes que vivan en nuestro Cloudinary (nada de URLs arbitrarias). */
export function validarProducto(e: EntradaProducto, categoriasIds: string[], prefijoFotos: string): { error: string } | { valor: EntradaProducto } {
  const nombre = txt(e?.nombre, 80);
  if (nombre.length < 2) return { error: "Escribe el nombre del producto." };
  if (!categoriasIds.includes(e.categoriaId)) return { error: "Elige una categoría." };
  const precio = Number(e.precio);
  if (!Number.isInteger(precio) || precio < 1000 || precio > 100_000_000) return { error: "El precio debe ser un número entero de al menos $1.000." };

  const fotos = Array.isArray(e.fotos) ? e.fotos : [];
  if (fotos.length < 1) return { error: "Sube al menos una foto." };
  if (fotos.length > 8) return { error: "Máximo 8 fotos." };
  if (!fotos.every((f) => typeof f === "string" && f.startsWith(prefijoFotos))) return { error: "Hay una foto que no es válida. Vuelve a subirla." };

  const variantes: VarianteEntrada[] = [];
  const vistas = new Set<string>();
  for (const v of Array.isArray(e.variantes) ? e.variantes.slice(0, 200) : []) {
    const talla = txt(v?.talla, 20);
    const color = txt(v?.color, 30);
    const stock = Number(v?.stock);
    if (!talla || !color) return { error: "Cada variante necesita talla y color." };
    if (!Number.isInteger(stock) || stock < 0 || stock > 9999) return { error: `El stock de ${color} ${talla} debe ser un entero entre 0 y 9999.` };
    const k = `${talla.toLowerCase()}|${color.toLowerCase()}`;
    if (vistas.has(k)) return { error: `${color} ${talla} está repetida.` };
    vistas.add(k);
    variantes.push({ talla, color, stock });
  }
  if (variantes.length < 1) return { error: "Agrega al menos una variante (talla y color)." };

  return { valor: { nombre, descripcion: txt(e.descripcion, 1000), categoriaId: e.categoriaId, precio, activo: !!e.activo, fotos, variantes } };
}
