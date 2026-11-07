"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { actualizarCategoria, crearCategoria, eliminarCategoria } from "@/app/admin/catalogo-actions";
import type { Categoria } from "@/lib/types";

const campo = "border-2 border-ink bg-white px-3 py-2 text-base outline-none focus:border-blue";

export function CategoriasEditor({ categorias }: { categorias: Categoria[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function correr(accion: () => Promise<{ ok: boolean; error?: string }>) {
    setOcupado(true);
    setError("");
    const r = await accion().catch(() => ({ ok: false, error: "No pudimos guardar. Revisa tu conexión." }));
    if (!r.ok) setError(r.error ?? "No se pudo guardar.");
    else router.refresh();
    setOcupado(false);
    return r.ok;
  }

  return (
    <div className="mt-6 space-y-6">
      <ul className="caja divide-y-2 divide-ink">
        {categorias.map((c) => (
          <Fila key={`${c.id}-${c.nombre}-${c.orden}`} c={c} ocupado={ocupado} correr={correr} />
        ))}
      </ul>

      <form
        className="caja flex flex-wrap items-end gap-3 p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const nombre = String(new FormData(form).get("nombre") ?? "");
          if (await correr(() => crearCategoria(nombre))) form.reset();
        }}
      >
        <label className="block flex-1 basis-56 text-sm font-bold">
          Nueva categoría
          <input name="nombre" required minLength={2} maxLength={40} placeholder="Ej: Accesorios" className={`${campo} mt-1 block w-full`} />
        </label>
        <button className="boton" disabled={ocupado}>Agregar</button>
      </form>

      {error && <p role="alert" className="border-2 border-ink bg-pink p-3 font-bold">{error}</p>}
    </div>
  );
}

function Fila({ c, ocupado, correr }: { c: Categoria; ocupado: boolean; correr: (a: () => Promise<{ ok: boolean; error?: string }>) => Promise<boolean> }) {
  const [nombre, setNombre] = useState(c.nombre);
  const [orden, setOrden] = useState(String(c.orden));
  const cambio = nombre.trim() !== c.nombre || Number(orden) !== c.orden;
  return (
    <li className="flex flex-wrap items-center gap-3 p-3">
      <input aria-label={`Nombre de ${c.nombre}`} value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} className={`${campo} min-w-0 flex-1 basis-44`} />
      <label className="flex items-center gap-2 text-sm font-bold">
        Orden
        <input aria-label={`Orden de ${c.nombre}`} type="number" min={0} max={999} value={orden} onChange={(e) => setOrden(e.target.value)} className={`${campo} w-20`} />
      </label>
      <button type="button" disabled={!cambio || ocupado} onClick={() => correr(() => actualizarCategoria(c.id, nombre, Number(orden)))} className="min-h-10 border-2 border-ink bg-yellow px-3 text-sm font-bold uppercase disabled:opacity-40">
        Guardar
      </button>
      <button
        type="button"
        disabled={ocupado}
        onClick={() => confirm(`¿Borrar la categoría "${c.nombre}"?`) && correr(() => eliminarCategoria(c.id))}
        className="min-h-10 border-2 border-ink bg-white px-3 text-sm font-bold uppercase hover:bg-pink disabled:opacity-40"
      >
        Borrar
      </button>
    </li>
  );
}
