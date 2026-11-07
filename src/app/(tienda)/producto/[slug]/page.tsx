import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SelectorVariante } from "@/components/selector-variante";
import { getCategorias, getProducto, getProductos } from "@/lib/catalog";
import { precio } from "@/lib/format";

// Prerenderiza los productos conocidos; los nuevos que cree el admin se resuelven en la primera visita.
export async function generateStaticParams() {
  return (await getProductos()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const p = await getProducto((await params).slug);
  return p ? { title: p.nombre, description: p.descripcion } : {};
}

export default function PaginaProducto({ params }: PageProps<"/producto/[slug]">) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6">
      <Link href="/" className="text-sm font-bold uppercase underline underline-offset-4">← Volver al catálogo</Link>
      <Suspense fallback={<div className="caja mt-6 aspect-[4/5] max-w-md animate-pulse bg-white/60" aria-hidden />}>
        <Ficha params={params} />
      </Suspense>
    </main>
  );
}

async function Ficha({ params }: { params: PageProps<"/producto/[slug]">["params"] }) {
  const p = await getProducto((await params).slug);
  if (!p) notFound();
  const categoria = (await getCategorias()).find((c) => c.id === p.categoriaId);

  return (
    <article className="mt-6 grid gap-8 md:grid-cols-2">
      {/* móvil: carrusel con swipe; escritorio: fotos en cuadrícula */}
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0" aria-label="Fotos">
        {p.fotos.map((src, i) => (
          <li
            key={src}
            className={`caja relative aspect-[4/5] w-[85%] shrink-0 snap-center overflow-hidden md:w-auto ${i === 0 ? "md:col-span-2" : ""}`}
          >
            <Image
              src={src}
              alt={`${p.nombre}, foto ${i + 1}`}
              fill
              sizes="(min-width: 768px) 50vw, 85vw"
              priority={i === 0}
              className="object-cover"
            />
          </li>
        ))}
      </ul>

      <div className="space-y-5 md:sticky md:top-28 md:self-start">
        {categoria && (
          <Link href={`/?cat=${categoria.id}`} className="inline-block border-2 border-ink bg-white px-2 py-0.5 text-xs font-bold uppercase">
            {categoria.nombre}
          </Link>
        )}
        <h1 className="font-display text-3xl uppercase leading-none sm:text-5xl">{p.nombre}</h1>
        <p className="font-display text-3xl">{precio(p.precio)}</p>
        <p className="max-w-prose text-lg">{p.descripcion}</p>
        <SelectorVariante producto={{ slug: p.slug, nombre: p.nombre, foto: p.fotos[0], precio: p.precio }} variantes={p.variantes} />
      </div>
    </article>
  );
}
