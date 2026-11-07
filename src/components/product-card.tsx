import Image from "next/image";
import Link from "next/link";
import { hexDe } from "@/lib/colores";
import { precio } from "@/lib/format";
import type { Producto } from "@/lib/types";

export function ProductCard({ p, prioridad = false }: { p: Producto; prioridad?: boolean }) {
  const stock = p.variantes.reduce((s, v) => s + v.stock, 0);
  const colores = [...new Set(p.variantes.map((v) => v.color))];
  return (
    <Link
      href={`/producto/${p.slug}`}
      className="caja group block transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
    >
      <div className="relative aspect-[4/5] overflow-hidden border-b-2 border-ink bg-paper">
        <Image
          src={p.fotos[0]}
          alt={p.nombre}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          priority={prioridad}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {stock === 0 && (
          <span className="absolute left-2 top-2 -rotate-3 border-2 border-ink bg-pink px-2 py-0.5 text-xs font-bold uppercase">Agotado</span>
        )}
        {stock > 0 && stock <= 10 && (
          <span className="absolute left-2 top-2 -rotate-3 border-2 border-ink bg-yellow px-2 py-0.5 text-xs font-bold uppercase">Últimas</span>
        )}
      </div>
      <div className="space-y-1.5 p-3">
        <h3 className="text-sm font-bold leading-tight sm:text-base">{p.nombre}</h3>
        <p className="font-display text-lg">{precio(p.precio)}</p>
        <ul className="flex gap-1" aria-label={`Colores: ${colores.join(", ")}`}>
          {colores.map((c) => (
            <li key={c} title={c} className="size-4 rounded-full border-2 border-ink" style={{ background: hexDe(c) }} />
          ))}
        </ul>
      </div>
    </Link>
  );
}
