"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { eliminarProducto, firmarSubida, guardarProducto } from "@/app/admin/catalogo-actions";
import type { Categoria } from "@/lib/types";

type Fila = { talla: string; color: string; stock: string };
type Inicial = {
  id: string; nombre: string; descripcion: string; categoriaId: string; precio: number; activo: boolean;
  fotos: string[]; variantes: { talla: string; color: string; stock: number }[];
};

const campo = "mt-1 block w-full border-2 border-ink bg-white px-3 py-3 text-base outline-none focus:border-blue";
const COLORES = ["Negro", "Blanco", "Gris", "Arena", "Azul", "Azul claro", "Rojo"];
const MAX_MB = 10;

export function ProductoForm({ categorias, inicial }: { categorias: Categoria[]; inicial?: Inicial }) {
  const router = useRouter();
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [categoriaId, setCategoriaId] = useState(inicial?.categoriaId ?? categorias[0]?.id ?? "");
  const [precio, setPrecio] = useState(String(inicial?.precio ?? ""));
  const [activo, setActivo] = useState(inicial?.activo ?? true);
  const [fotos, setFotos] = useState<string[]>(inicial?.fotos ?? []);
  const [filas, setFilas] = useState<Fila[]>(inicial?.variantes.map((v) => ({ ...v, stock: String(v.stock) })) ?? []);
  const [gTallas, setGTallas] = useState("");
  const [gColores, setGColores] = useState("");
  const [error, setError] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function subir(lista: FileList | null) {
    // copia: el input se limpia justo después y la FileList es "viva"
    const files = Array.from(lista ?? []);
    if (!files.length) return;
    setSubiendo(true);
    setError("");
    try {
      const f = await firmarSubida();
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error(`"${file.name}" no es una imagen.`);
        if (file.size > MAX_MB * 1024 * 1024) throw new Error(`"${file.name}" pesa más de ${MAX_MB} MB.`);
        const fd = new FormData();
        fd.append("file", file);
        fd.append("api_key", f.apiKey);
        fd.append("timestamp", String(f.timestamp));
        fd.append("folder", f.folder);
        fd.append("signature", f.signature);
        const r = await fetch(`https://api.cloudinary.com/v1_1/${f.cloudName}/image/upload`, { method: "POST", body: fd });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error?.message ?? "No se pudo subir la imagen.");
        setFotos((prev) => [...prev, j.secure_url]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir la imagen.");
    } finally {
      setSubiendo(false);
    }
  }

  const mover = (i: number, d: -1 | 1) =>
    setFotos((f) => {
      const n = [...f];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });

  function generar() {
    const lista = (s: string) => [...new Set(s.split(",").map((x) => x.trim()).filter(Boolean))];
    const tallas = lista(gTallas);
    const colores = lista(gColores);
    if (!tallas.length || !colores.length) return setError("Escribe tallas y colores separados por coma, por ejemplo S, M, L.");
    setError("");
    setFilas((prev) => {
      const nuevas = colores.flatMap((color) => tallas.map((talla) => ({ talla, color, stock: "0" })));
      const ya = new Set(prev.map((f) => `${f.talla.toLowerCase()}|${f.color.toLowerCase()}`));
      return [...prev, ...nuevas.filter((f) => !ya.has(`${f.talla.toLowerCase()}|${f.color.toLowerCase()}`))];
    });
  }

  const editar = (i: number, cambio: Partial<Fila>) => setFilas((f) => f.map((x, j) => (j === i ? { ...x, ...cambio } : x)));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando || subiendo) return;
    setGuardando(true);
    setError("");
    const r = await guardarProducto(inicial?.id ?? null, {
      nombre, descripcion, categoriaId, activo, fotos,
      precio: Number(precio.replace(/\D/g, "")),
      variantes: filas.map((f) => ({ talla: f.talla, color: f.color, stock: Number(f.stock) })),
    }).catch(() => ({ ok: false as const, error: "No pudimos guardar. Revisa tu conexión." }));
    if (!r.ok) {
      setError(r.error);
      setGuardando(false);
      return;
    }
    // Next conserva el estado de las páginas ya visitadas: se deja el formulario listo para la próxima vez
    setGuardando(false);
    if (!inicial) {
      setNombre(""); setDescripcion(""); setCategoriaId(categorias[0]?.id ?? ""); setPrecio(""); setActivo(true); setFotos([]); setFilas([]); setGTallas(""); setGColores("");
    }
    router.push("/admin/productos");
    router.refresh();
  }

  async function borrar() {
    if (!inicial || !confirm(`¿Borrar "${inicial.nombre}"? No se puede deshacer. Los pedidos ya hechos no se afectan.`)) return;
    setGuardando(true);
    await eliminarProducto(inicial.id);
    setGuardando(false);
    router.push("/admin/productos");
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-8">
      <section className="caja space-y-5 p-4 sm:p-6">
        <h2 className="font-display text-xl uppercase">Datos</h2>
        <label className="block font-bold">
          Nombre
          <input required minLength={2} maxLength={80} value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} />
        </label>
        <label className="block font-bold">
          Descripción
          <textarea rows={4} maxLength={1000} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className={campo} />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-bold">
            Categoría
            <select required value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className={campo}>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </label>
          <label className="block font-bold">
            Precio (COP)
            <input required inputMode="numeric" placeholder="129900" value={precio} onChange={(e) => setPrecio(e.target.value)} className={campo} />
          </label>
        </div>
        <label className="flex items-center gap-3 font-bold">
          <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} className="size-5 accent-ink" />
          Visible en la tienda
        </label>
      </section>

      <section className="caja space-y-4 p-4 sm:p-6">
        <h2 className="font-display text-xl uppercase">Fotos</h2>
        <p className="text-sm">La primera es la portada. Puedes subir varias a la vez (máx. {MAX_MB} MB cada una).</p>
        {fotos.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {fotos.map((src, i) => (
              <li key={src} className="space-y-2">
                <span className="relative block aspect-[4/5] overflow-hidden border-2 border-ink bg-paper">
                  <Image src={src} alt={`Foto ${i + 1}`} fill sizes="200px" className="object-cover" />
                  {i === 0 && <span className="absolute left-1 top-1 border-2 border-ink bg-yellow px-1.5 text-xs font-bold uppercase">Portada</span>}
                </span>
                <span className="flex flex-wrap gap-1">
                  <button type="button" aria-label="Mover a la izquierda" disabled={i === 0} onClick={() => mover(i, -1)} className="size-11 shrink-0 border-2 border-ink font-bold disabled:opacity-30">←</button>
                  <button type="button" aria-label="Mover a la derecha" disabled={i === fotos.length - 1} onClick={() => mover(i, 1)} className="size-11 shrink-0 border-2 border-ink font-bold disabled:opacity-30">→</button>
                  <button type="button" onClick={() => setFotos((f) => f.filter((_, j) => j !== i))} className="min-h-11 flex-1 border-2 border-ink bg-white px-2 text-sm font-bold uppercase hover:bg-pink">Quitar</button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <label className="boton cursor-pointer">
          {subiendo ? "Subiendo…" : "+ Subir fotos"}
          <input type="file" accept="image/*" multiple disabled={subiendo || fotos.length >= 8} className="sr-only" onChange={(e) => { subir(e.target.files); e.target.value = ""; }} />
        </label>
      </section>

      <section className="caja space-y-4 p-4 sm:p-6">
        <h2 className="font-display text-xl uppercase">Variantes y stock</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block text-sm font-bold">
            Tallas (separadas por coma)
            <input value={gTallas} onChange={(e) => setGTallas(e.target.value)} placeholder="S, M, L, XL" className={campo} />
          </label>
          <label className="block text-sm font-bold">
            Colores (separados por coma)
            <input value={gColores} onChange={(e) => setGColores(e.target.value)} placeholder="Negro, Azul" list="colores" className={campo} />
          </label>
          <button type="button" onClick={generar} className="boton bg-white">Crear combinaciones</button>
        </div>
        <datalist id="colores">
          {COLORES.map((c) => <option key={c} value={c} />)}
        </datalist>

        {filas.length > 0 && (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-96 text-left">
              <thead>
                <tr className="text-xs uppercase">
                  <th className="py-2 pr-2">Talla</th>
                  <th className="py-2 pr-2">Color</th>
                  <th className="py-2 pr-2">Stock</th>
                  <th className="py-2"><span className="sr-only">Quitar</span></th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f, i) => (
                  <tr key={i}>
                    <td className="pb-2 pr-2"><input aria-label={`Talla de la fila ${i + 1}`} required maxLength={20} value={f.talla} onChange={(e) => editar(i, { talla: e.target.value })} className="w-full border-2 border-ink bg-white px-2 py-2" /></td>
                    <td className="pb-2 pr-2"><input aria-label={`Color de la fila ${i + 1}`} required maxLength={30} list="colores" value={f.color} onChange={(e) => editar(i, { color: e.target.value })} className="w-full border-2 border-ink bg-white px-2 py-2" /></td>
                    <td className="pb-2 pr-2"><input aria-label={`Stock de ${f.color} ${f.talla}`} required type="number" min={0} max={9999} step={1} value={f.stock} onChange={(e) => editar(i, { stock: e.target.value })} className="w-24 border-2 border-ink bg-white px-2 py-2" /></td>
                    <td className="pb-2"><button type="button" aria-label={`Quitar ${f.color} ${f.talla}`} onClick={() => setFilas((x) => x.filter((_, j) => j !== i))} className="size-10 border-2 border-ink font-bold hover:bg-pink">×</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <button type="button" onClick={() => setFilas((f) => [...f, { talla: "", color: "", stock: "0" }])} className="toque text-sm font-bold uppercase underline underline-offset-4">+ Agregar una variante</button>
      </section>

      {error && (
        <p role="alert" className="border-2 border-ink bg-pink p-3 font-bold">{error}</p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="boton" disabled={guardando || subiendo}>{guardando ? "Guardando…" : inicial ? "Guardar cambios" : "Crear producto"}</button>
        {inicial && (
          <button type="button" onClick={borrar} disabled={guardando} className="min-h-12 px-3 text-sm font-bold uppercase text-ink underline underline-offset-4 hover:text-pink">Borrar producto</button>
        )}
      </div>
    </form>
  );
}
