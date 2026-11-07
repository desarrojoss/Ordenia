"use client";

import Link from "next/link";
import { useCarrito } from "@/lib/carrito-store";

export function CarritoLink() {
  const { cantidad } = useCarrito();
  return (
    <Link
      href="/carrito"
      aria-label={`Carrito, ${cantidad} ${cantidad === 1 ? "artículo" : "artículos"}`}
      className="relative inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-2 text-sm font-bold uppercase shadow-[3px_3px_0_0_var(--color-ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      Carrito
      {cantidad > 0 && (
        <span className="absolute -right-2 -top-2 grid min-w-6 place-items-center rounded-full border-2 border-ink bg-pink px-1 text-xs">{cantidad}</span>
      )}
    </Link>
  );
}
