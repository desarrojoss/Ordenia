import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductoForm } from "@/components/producto-form";
import { getCategoriasAdmin, getProductoAdmin } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditarProducto({ params }: PageProps<"/admin/productos/[id]">) {
  const { id } = await params;
  const [p, categorias] = await Promise.all([getProductoAdmin(id), getCategoriasAdmin()]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/productos" className="toque text-sm font-bold uppercase underline underline-offset-4">← Productos</Link>
      <h1 className="mt-3 font-display text-3xl uppercase sm:text-4xl">{p.nombre}</h1>
      <ProductoForm
        key={JSON.stringify([p.id, p.precio, p.activo, p.fotos, p.variantes, p.nombre, p.descripcion, p.categoriaId])}
        categorias={categorias}
        inicial={{
          id: p.id, nombre: p.nombre, descripcion: p.descripcion, categoriaId: p.categoriaId, precio: p.precio,
          activo: p.activo, fotos: p.fotos, variantes: p.variantes.map(({ talla, color, stock }) => ({ talla, color, stock })),
        }}
      />
    </>
  );
}
