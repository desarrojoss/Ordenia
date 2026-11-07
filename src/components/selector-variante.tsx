"use client";

import { useState } from "react";
import { hexDe } from "@/lib/colores";
import type { Variante } from "@/lib/types";

const ORDEN = ["XS", "S", "M", "L", "XL", "XXL", "Única"];
const rank = (t: string) => (ORDEN.includes(t) ? ORDEN.indexOf(t) : 100 + Number(t));

export function SelectorVariante({ variantes }: { variantes: Variante[] }) {
  const colores = [...new Set(variantes.map((v) => v.color))];
  const tallas = [...new Set(variantes.map((v) => v.talla))].sort((a, b) => rank(a) - rank(b));
  const stockDe = (talla: string, color: string) => variantes.find((v) => v.talla === talla && v.color === color)?.stock ?? 0;

  // arranca en el primer color/talla que tenga existencias
  const inicial = variantes.find((v) => v.stock > 0) ?? variantes[0];
  const [color, setColor] = useState(inicial.color);
  const [talla, setTalla] = useState(inicial.talla);
  const stock = stockDe(talla, color);

  function elegirColor(c: string) {
    setColor(c);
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
                onClick={() => setTalla(t)}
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
    </div>
  );
}
