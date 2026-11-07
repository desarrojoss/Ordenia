import Link from "next/link";
import { Suspense } from "react";
import { FiltrosForm } from "@/components/filtros-form";
import { ProductCard } from "@/components/product-card";
import { getCategorias, getProductos } from "@/lib/catalog";
import { coloresDe, filtrarProductos, hayFiltros, leerFiltros, tallasDe } from "@/lib/filtros";

export default function Inicio({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-4xl uppercase leading-[1.1] sm:text-6xl">
        Ropa de calle <span className="inline-block bg-pink px-2 leading-none">sin filas</span>
      </h1>
      <p className="mt-3 max-w-xl text-lg">Elige tus prendas, arma el pedido y nos llega por WhatsApp listo para confirmar.</p>
      <Suspense fallback={<Esqueleto />}>
        <Catalogo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Catalogo({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const f = leerFiltros(await searchParams);
  const [categorias, todos] = await Promise.all([getCategorias(), getProductos()]);
  const lista = filtrarProductos(todos, f);
  const pill = (activa: boolean) =>
    `border-2 border-ink px-4 py-2 text-sm font-bold uppercase whitespace-nowrap ${activa ? "bg-ink text-white" : "bg-white"}`;

  return (
    <>
      <div className="mt-8">
        <FiltrosForm f={f} tallas={tallasDe(todos)} colores={coloresDe(todos)} conFiltros={hayFiltros(f)} />
      </div>

      <nav aria-label="Categorías" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2">
        <Link href="/" className={pill(!f.cat)}>Todo</Link>
        {categorias.map((c) => (
          <Link key={c.id} href={`/?cat=${c.id}`} className={pill(f.cat === c.id)}>
            {c.nombre}
          </Link>
        ))}
      </nav>

      <p className="mt-4 text-sm font-bold uppercase" aria-live="polite">
        {lista.length} {lista.length === 1 ? "prenda" : "prendas"}
        {f.q && <> para «{f.q}»</>}
      </p>

      {lista.length === 0 ? (
        <div className="caja mt-4 p-8 text-center">
          <p className="font-display text-2xl uppercase">Nada por aquí</p>
          <p className="mt-2">Prueba con otra búsqueda o quita algún filtro.</p>
          <Link href="/" className="boton mt-4">Ver todo</Link>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {lista.map((p, i) => (
            <li key={p.id}>
              <ProductCard p={p} prioridad={i < 4} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Esqueleto() {
  return (
    <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="caja aspect-[4/6] animate-pulse bg-white/60" />
      ))}
    </ul>
  );
}
