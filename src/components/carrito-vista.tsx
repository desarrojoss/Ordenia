"use client";

import Image from "next/image";
import Link from "next/link";
import { cambiarCantidad, quitar, useCarrito } from "@/lib/carrito-store";
import { precio } from "@/lib/format";
import { calcularTotales } from "@/lib/totales";
import { ResumenTotales } from "./resumen-totales";

export function CarritoVista({ envio, gratisDesde }: { envio: number; gratisDesde: number }) {
  const { items } = useCarrito();
  const t = calcularTotales(items, envio, gratisDesde);

  if (items.length === 0) {
    return (
      <div className="caja mt-6 p-8 text-center">
        <p className="font-display text-2xl uppercase">Tu carrito está vacío</p>
        <p className="mt-2">Elige algo del catálogo y vuelve aquí.</p>
        <Link href="/" className="boton mt-4">Ver el catálogo</Link>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="space-y-4">
        {items.map((i) => (
          <li key={i.sku} className="caja flex gap-4 p-3">
            <Link href={`/producto/${i.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden border-2 border-ink sm:w-28">
              <Image src={i.foto} alt={i.nombre} fill sizes="112px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div>
                <Link href={`/producto/${i.slug}`} className="font-bold leading-tight">{i.nombre}</Link>
                <p className="text-sm">{i.color} · Talla {i.talla}</p>
                <p className="font-display text-lg">{precio(i.precio * i.cantidad)}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center border-2 border-ink">
                  <button type="button" aria-label={`Menos ${i.nombre}`} onClick={() => cambiarCantidad(i.sku, i.cantidad - 1)} className="size-10 text-xl font-bold hover:bg-yellow">−</button>
                  <span className="grid min-w-10 place-items-center font-bold" aria-live="polite">{i.cantidad}</span>
                  <button type="button" aria-label={`Más ${i.nombre}`} disabled={i.cantidad >= i.max} onClick={() => cambiarCantidad(i.sku, i.cantidad + 1)} className="size-10 text-xl font-bold hover:bg-yellow disabled:opacity-30 disabled:hover:bg-transparent">+</button>
                </div>
                <button type="button" onClick={() => quitar(i.sku)} className="min-h-10 px-2 text-sm font-bold underline underline-offset-4">Quitar</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="caja h-fit space-y-4 p-4 lg:sticky lg:top-28">
        <ResumenTotales {...t} gratisDesde={gratisDesde} />
        <Link href="/checkout" className="boton w-full">Continuar con el pedido</Link>
      </aside>
    </div>
  );
}
