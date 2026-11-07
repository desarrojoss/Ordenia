"use client";

import Link from "next/link";
import { useState } from "react";
import { agregar } from "@/lib/carrito-store";
import { hexDe } from "@/lib/colores";
import type { Variante } from "@/lib/types";

const ORDEN = ["XS", "S", "M", "L", "XL", "XXL", "Única"];
const rank = (t: string) => (ORDEN.includes(t) ? ORDEN.indexOf(t) : 100 + Number(t));

type Resumen = { slug: string; nombre: string; foto: string; precio: number };

export function SelectorVariante({ producto, variantes }: { producto: Resumen; variantes: Variante[] }) {
  const colores = [...new Set(variantes.map((v) => v.color))];
  const tallas = [...new Set(variantes.map((v) => v.talla))].sort((a, b) => rank(a) - rank(b));
  const stockDe = (talla: string, color: string) => variantes.find((v) => v.talla === talla && v.color === color)?.stock ?? 0;

  // arranca en el primer color/talla que tenga existencias
  const inicial = variantes.find((v) => v.stock > 0) ?? variantes[0];
  const [color, setColor] = useState(inicial.color);
  const [talla, setTalla] = useState(inicial.talla);
  const stock = stockDe(talla, color);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  function elegirColor(c: string) {
    setColor(c);
    setAviso(null);
    if (stockDe(talla, c) === 0) setTalla(tallas.find((t) => stockDe(t, c) > 0) ?? talla);
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase">
          Color: <span className="font-normal">{color}</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {colores.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => elegirColor(c)}
              aria-pressed={c === color}
              aria-label={c}
              title={c}
              className={`size-11 rounded-full border-2 border-ink p-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue ${c === color ? "ring-2 ring-offset-2 ring-ink" : ""}`}
            >
              <span className="block size-full rounded-full border border-ink/30" style={{ background: hexDe(c) }} />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase">Talla: <span className="font-normal">{talla}</span></legend>
        <div className="flex flex-wrap gap-2">
          {tallas.map((t) => {
            const agotada = stockDe(t, color) === 0;
            return (
              <button
                key={t}
                type="button"
                disabled={agotada}
                onClick={() => { setTalla(t); setAviso(null); }}
                aria-pressed={t === talla}
                className={`chip focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:bg-transparent disabled:text-ink/40 disabled:line-through ${t === talla ? "bg-ink text-white" : ""}`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </fieldset>

      <p
        className={`inline-block border-2 border-ink px-3 py-1 text-sm font-bold uppercase ${stock === 0 ? "bg-pink" : stock <= 5 ? "bg-yellow" : "bg-mint"}`}
        aria-live="polite"
      >
        {stock === 0 ? "Agotado" : stock <= 5 ? `Quedan ${stock}` : "Disponible"}
      </p>

      <div className="space-y-3">
        <button
          type="button"
          className="boton w-full sm:w-auto sm:min-w-64"
          disabled={stock === 0}
          onClick={() => {
            const ok = agregar({
              sku: variantes.find((v) => v.talla === talla && v.color === color)!.sku,
              slug: producto.slug, nombre: producto.nombre, foto: producto.foto, precio: producto.precio,
              talla, color, max: stock,
            });
            setAviso(ok ? { ok, texto: "Agregado al carrito" } : { ok, texto: "Ya tienes en el carrito todas las unidades disponibles" });
          }}
        >
          {stock === 0 ? "Agotado" : "Agregar al carrito"}
        </button>
        <p role="status" className="min-h-6 text-sm font-bold">
          {aviso && (
            <>
              {aviso.texto}{" "}
              {aviso.ok && <Link href="/carrito" className="underline underline-offset-4">Ver carrito →</Link>}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
