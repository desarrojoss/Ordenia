import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BotonActivo } from "@/components/boton-activo";
import { getCategoriasAdmin, getProductosAdmin } from "@/lib/admin-data";
import { precio } from "@/lib/format";

export const metadata: Metadata = { title: "Productos" };

export default async function Productos() {
  const [productos, categorias] = await Promise.all([getProductosAdmin(), getCategoriasAdmin()]);
  const nombreCat = new Map(categorias.map((c) => [c.id, c.nombre]));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl uppercase sm:text-4xl">Productos</h1>
          <p className="mt-1 text-sm">{productos.length} en total · los ocultos no aparecen en la tienda.</p>
        </div>
        <Link href="/admin/productos/nuevo" className="boton">+ Nuevo producto</Link>
      </div>

      {productos.length === 0 ? (
        <p className="caja mt-6 p-6">Aún no hay productos. Crea el primero.</p>
      ) : (
        <ul className="caja mt-6 divide-y-2 divide-ink">
          {productos.map((p) => {
            const stock = p.variantes.reduce((s, v) => s + v.stock, 0);
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3">
                <span className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden border-2 border-ink bg-paper">
                  {p.fotos[0] && <Image src={p.fotos[0]} alt="" fill sizes="56px" className={`object-cover ${p.activo ? "" : "grayscale"}`} />}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  <Link href={`/admin/productos/${p.id}`} className="font-bold leading-tight underline-offset-4 hover:underline">{p.nombre}</Link>
                  <p className="text-sm">
                    {nombreCat.get(p.categoriaId) ?? "Sin categoría"} · {precio(p.precio)}
                  </p>
                </div>
                <span className={`border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${stock === 0 ? "bg-pink" : "bg-white"}`}>
                  {stock === 0 ? "Sin stock" : `${stock} uds`}
                </span>
                <span className={`border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${p.activo ? "bg-mint" : "bg-paper text-ink/60"}`}>
                  {p.activo ? "Visible" : "Oculto"}
                </span>
                <div className="flex gap-2">
                  <Link href={`/admin/productos/${p.id}`} className="inline-flex min-h-10 items-center border-2 border-ink bg-yellow px-3 text-sm font-bold uppercase">Editar</Link>
                  <BotonActivo id={p.id} activo={p.activo} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
