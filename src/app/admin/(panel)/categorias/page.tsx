import type { Metadata } from "next";
import { CategoriasEditor } from "@/components/categorias-editor";
import { getCategoriasAdmin } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Categorías" };

export default async function Categorias() {
  const categorias = await getCategoriasAdmin();
  return (
    <>
      <h1 className="font-display text-3xl uppercase sm:text-4xl">Categorías</h1>
      <p className="mt-1 text-sm">El orden define cómo se ven en la tienda (de menor a mayor). Una categoría con productos no se puede borrar.</p>
      <CategoriasEditor categorias={categorias} />
    </>
  );
}
