"use client";

import Image from "next/image";
import { useState } from "react";
import { guardarAjustes } from "@/app/admin/ajustes-actions";
import { firmarSubida } from "@/app/admin/catalogo-actions";
import type { Ajustes } from "@/lib/types";

// acepta "15.000", "$ 15,000", etc.; cualquier otra cosa ("abc", vacío) es NaN y el servidor la rechaza
const aNumero = (t: string) => {
  const limpio = t.replace(/[.\s,$]/g, "");
  return /^\d+$/.test(limpio) ? Number(limpio) : NaN;
};

const campo = "mt-1 block w-full border-2 border-ink bg-white px-3 py-3 text-base outline-none focus:border-blue";

export function AjustesForm({ inicial, demo }: { inicial: Ajustes; demo: boolean }) {
  const [nombre, setNombre] = useState(inicial.nombre);
  const [logoUrl, setLogoUrl] = useState(inicial.logoUrl);
  const [whatsapp, setWhatsapp] = useState(inicial.whatsapp);
  const [envio, setEnvio] = useState(String(inicial.envio));
  const [gratis, setGratis] = useState(String(inicial.envioGratisDesde));
  const [bienvenida, setBienvenida] = useState(inicial.bienvenida);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);

  async function subirLogo(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) return setError("El logo debe ser una imagen de hasta 5 MB.");
    setSubiendo(true);
    try {
      const f = await firmarSubida("tienda");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", f.apiKey);
      fd.append("timestamp", String(f.timestamp));
      fd.append("folder", f.folder);
      fd.append("signature", f.signature);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${f.cloudName}/image/upload`, { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error?.message ?? "No se pudo subir el logo.");
      setLogoUrl(j.secure_url);
      setListo(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo subir el logo.");
    } finally {
      setSubiendo(false);
    }
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando || subiendo) return;
    setGuardando(true);
    setError("");
    setListo(false);
    const r = await guardarAjustes({
      nombre, logoUrl, whatsapp, bienvenida,
      envio: aNumero(envio),
      envioGratisDesde: aNumero(gratis),
    }).catch(() => ({ ok: false as const, error: "No pudimos guardar. Revisa tu conexión." }));
    if (r.ok) setListo(true);
    else setError(r.error);
    setGuardando(false);
  }

  return (
    <form onSubmit={enviar} className="mt-6 max-w-2xl space-y-8">
      <section className="caja space-y-5 p-4 sm:p-6">
        <h2 className="font-display text-xl uppercase">Tu tienda</h2>
        <label className="block font-bold">
          Nombre
          <input required minLength={2} maxLength={40} value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} />
        </label>
        <div>
          <p className="font-bold">Logo <span className="font-normal">(opcional, reemplaza al nombre en la cabecera)</span></p>
          {logoUrl && (
            <div className="mt-2 flex items-center gap-4">
              <span className="border-2 border-ink bg-paper p-2">
                <Image src={logoUrl} alt="Logo actual" width={160} height={40} className="h-10 w-auto" />
              </span>
              <button type="button" onClick={() => { setLogoUrl(""); setListo(false); }} className="text-sm font-bold uppercase underline underline-offset-4">Quitar</button>
            </div>
          )}
          <label className="boton mt-3 cursor-pointer">
            {subiendo ? "Subiendo…" : logoUrl ? "Cambiar logo" : "+ Subir logo"}
            <input type="file" accept="image/*" disabled={subiendo} className="sr-only" onChange={(e) => { subirLogo(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        <label className="block font-bold">
          Mensaje de bienvenida
          <textarea rows={2} maxLength={200} value={bienvenida} onChange={(e) => setBienvenida(e.target.value)} className={campo} />
          <span className="text-sm font-normal">Pasa en la cinta amarilla de arriba.</span>
        </label>
      </section>

      <section className="caja space-y-5 p-4 sm:p-6">
        <h2 className="font-display text-xl uppercase">Pedidos y envío</h2>
        <label className="block font-bold">
          WhatsApp que recibe los pedidos
          <input required inputMode="numeric" value={whatsapp} disabled={demo} onChange={(e) => setWhatsapp(e.target.value)} placeholder="573001234567" className={`${campo} disabled:bg-paper disabled:text-ink/60`} />
          <span className="text-sm font-normal">
            {demo ? "En la demo este número no se puede cambiar." : "Con indicativo de país y sin el +. Ejemplo para Colombia: 573001234567."}
          </span>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-bold">
            Costo de envío (COP)
            <input required inputMode="numeric" value={envio} onChange={(e) => setEnvio(e.target.value)} className={campo} />
          </label>
          <label className="block font-bold">
            Envío gratis desde (COP)
            <input required inputMode="numeric" value={gratis} onChange={(e) => setGratis(e.target.value)} className={campo} />
            <span className="text-sm font-normal">0 = nunca es gratis.</span>
          </label>
        </div>
      </section>

      {error && <p role="alert" className="border-2 border-ink bg-pink p-3 font-bold">{error}</p>}
      {listo && <p role="status" className="border-2 border-ink bg-mint p-3 font-bold">Cambios guardados. Ya se ven en la tienda.</p>}
      <button type="submit" className="boton" disabled={guardando || subiendo}>{guardando ? "Guardando…" : "Guardar cambios"}</button>
    </form>
  );
}
