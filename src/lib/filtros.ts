import type { Producto } from "./types";

export type Orden = "nuevos" | "precio-asc" | "precio-desc";
export type Filtros = {
  q: string;
  cat: string;
  tallas: string[];
  colores: string[];
  min?: number;
  max?: number;
  orden: Orden;
};

type SP = Record<string, string | string[] | undefined>;
const lista = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const num = (v: string | string[] | undefined) => {
  const n = Number(lista(v)[0]);
  return lista(v)[0] && Number.isFinite(n) && n >= 0 ? n : undefined;
};
const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function leerFiltros(sp: SP): Filtros {
  const orden = lista(sp.orden)[0];
  return {
    q: (lista(sp.q)[0] ?? "").trim(),
    cat: lista(sp.cat)[0] ?? "",
    tallas: lista(sp.talla),
    colores: lista(sp.color),
    min: num(sp.min),
    max: num(sp.max),
    orden: orden === "precio-asc" || orden === "precio-desc" ? orden : "nuevos",
  };
}

export function filtrarProductos(ps: Producto[], f: Filtros): Producto[] {
  const q = sinTildes(f.q);
  const out = ps.filter((p) => {
    if (!p.activo) return false;
    if (f.cat && p.categoriaId !== f.cat) return false;
    if (q && !sinTildes(`${p.nombre} ${p.descripcion}`).includes(q)) return false;
    if (f.min !== undefined && p.precio < f.min) return false;
    if (f.max !== undefined && p.precio > f.max) return false;
    // talla y color deben coincidir en la MISMA variante con stock
    if (f.tallas.length || f.colores.length) {
      return p.variantes.some(
        (v) => v.stock > 0 && (!f.tallas.length || f.tallas.includes(v.talla)) && (!f.colores.length || f.colores.includes(v.color)),
      );
    }
    return true;
  });
  return out.sort((a, b) =>
    f.orden === "precio-asc" ? a.precio - b.precio : f.orden === "precio-desc" ? b.precio - a.precio : b.creado - a.creado,
  );
}

const ORDEN_TALLA = ["XS", "S", "M", "L", "XL", "XXL", "Única"];
const rank = (t: string) => (ORDEN_TALLA.includes(t) ? ORDEN_TALLA.indexOf(t) : 100 + Number(t));

export const tallasDe = (ps: Producto[]) =>
  [...new Set(ps.flatMap((p) => p.variantes.map((v) => v.talla)))].sort((a, b) => rank(a) - rank(b));
export const coloresDe = (ps: Producto[]) => [...new Set(ps.flatMap((p) => p.variantes.map((v) => v.color)))].sort();

export function hayFiltros(f: Filtros) {
  return Boolean(f.q || f.cat || f.tallas.length || f.colores.length || f.min !== undefined || f.max !== undefined);
}
