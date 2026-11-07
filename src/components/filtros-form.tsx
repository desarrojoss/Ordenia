import Link from "next/link";
import { hexDe } from "@/lib/colores";
import type { Filtros } from "@/lib/filtros";

// Formulario GET nativo: sin JavaScript en el cliente, los filtros viven en la URL.
export function FiltrosForm({
  f, tallas, colores, conFiltros,
}: { f: Filtros; tallas: string[]; colores: string[]; conFiltros: boolean }) {
  const abierto = f.tallas.length > 0 || f.colores.length > 0 || f.min !== undefined || f.max !== undefined;
  return (
    <form action="/" className="space-y-3">
      {f.cat && <input type="hidden" name="cat" value={f.cat} />}
      <div className="flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={f.q}
          placeholder="Buscar hoodies, jeans, gorras…"
          aria-label="Buscar productos"
          className="min-w-0 flex-1 border-2 border-ink bg-white px-4 py-3 text-base shadow-[3px_3px_0_0_var(--color-ink)] outline-none focus:border-blue"
        />
        <button className="boton" type="submit">Buscar</button>
      </div>

      <details open={abierto} className="caja">
        <summary className="cursor-pointer select-none px-4 py-3 font-display text-sm uppercase">Filtros y orden</summary>
        <div className="space-y-5 border-t-2 border-ink p-4">
          <fieldset>
            <legend className="mb-2 text-xs font-bold uppercase">Talla</legend>
            <div className="flex flex-wrap gap-2">
              {tallas.map((t) => (
                <label key={t}>
                  <input type="checkbox" name="talla" value={t} defaultChecked={f.tallas.includes(t)} className="peer sr-only" />
                  <span className="chip peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-blue">{t}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-xs font-bold uppercase">Color</legend>
            <div className="flex flex-wrap gap-2">
              {colores.map((c) => (
                <label key={c}>
                  <input type="checkbox" name="color" value={c} defaultChecked={f.colores.includes(c)} className="peer sr-only" />
                  <span className="chip gap-2 peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-blue">
                    <i className="size-4 rounded-full border-2 border-current" style={{ background: hexDe(c) }} />
                    {c}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid grid-cols-2 gap-3 sm:max-w-md">
            <legend className="mb-2 text-xs font-bold uppercase">Precio (COP)</legend>
            <input type="number" name="min" min={0} step={1000} defaultValue={f.min} placeholder="Mínimo" aria-label="Precio mínimo" className="border-2 border-ink bg-white px-3 py-2" />
            <input type="number" name="max" min={0} step={1000} defaultValue={f.max} placeholder="Máximo" aria-label="Precio máximo" className="border-2 border-ink bg-white px-3 py-2" />
          </fieldset>

          <label className="block text-xs font-bold uppercase sm:max-w-md">
            Ordenar por
            <select name="orden" defaultValue={f.orden} className="mt-2 block w-full border-2 border-ink bg-white px-3 py-2 text-base normal-case">
              <option value="nuevos">Más nuevos</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button className="boton" type="submit">Aplicar</button>
            {conFiltros && (
              <Link href="/" className="toque text-sm font-bold underline underline-offset-4">
                Limpiar todo
              </Link>
            )}
          </div>
        </div>
      </details>
    </form>
  );
}
