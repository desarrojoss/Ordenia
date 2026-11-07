import type { Metadata } from "next";
import Link from "next/link";
import { ProductoForm } from "@/components/producto-form";
import { getCategoriasAdmin } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Nuevo producto" };

export default async function NuevoProducto() {
  const categorias = await getCategoriasAdmin();
  return (
    <>
      <Link href="/admin/productos" className="toque text-sm font-bold uppercase underline underline-offset-4">← Productos</Link>
      <h1 className="mt-3 font-display text-3xl uppercase sm:text-4xl">Nuevo producto</h1>
      <ProductoForm categorias={categorias} />
    </>
  );
}
