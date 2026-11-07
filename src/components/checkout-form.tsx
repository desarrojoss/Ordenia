"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { crearPedido } from "@/app/(tienda)/checkout/actions";
import { useCarrito, vaciar } from "@/lib/carrito-store";
import { precio } from "@/lib/format";
import { calcularTotales } from "@/lib/totales";
import type { Pago } from "@/lib/types";
import { ResumenTotales } from "./resumen-totales";

const campo = "mt-1 block w-full border-2 border-ink bg-white px-3 py-3 text-base outline-none focus:border-blue";

export function CheckoutForm({ envio, gratisDesde }: { envio: number; gratisDesde: number }) {
  const { items } = useCarrito();
  const router = useRouter();
  const [pago, setPago] = useState<Pago>("transferencia");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const t = calcularTotales(items, envio, gratisDesde);

  if (items.length === 0 && !enviando) {
    return (
      <div className="caja mt-6 p-8 text-center">
        <p className="font-display text-2xl uppercase">No hay nada que pedir</p>
        <Link href="/" className="boton mt-4">Ver el catálogo</Link>
      </div>
    );
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const f = new FormData(e.currentTarget);
    const v = (n: string) => String(f.get(n) ?? "");
    setEnviando(true);
    setError("");
    const r = await crearPedido({
      items: items.map((i) => ({ productoId: i.slug, talla: i.talla, color: i.color, cantidad: i.cantidad })),
      cliente: { nombre: v("nombre"), telefono: v("telefono"), ciudad: v("ciudad"), direccion: v("direccion"), nota: v("nota") },
      pago,
      web: v("web"),
    }).catch(() => ({ ok: false as const, error: "No hay conexión. Revisa tu internet e intenta de nuevo." }));
    if (!r.ok) {
      setError(r.error);
      setEnviando(false);
      return;
    }
    vaciar();
    setEnviando(false); // Next conserva esta página al volver: que el botón no quede bloqueado
    router.replace(`/pedido/${r.id}?nuevo=1`);
  }

  return (
    <form onSubmit={enviar} className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        <label className="block font-bold">
          Nombre completo
          <input name="nombre" required minLength={2} maxLength={80} autoComplete="name" className={campo} />
        </label>
        <label className="block font-bold">
          Teléfono / WhatsApp
          <input name="telefono" type="tel" inputMode="tel" required minLength={7} maxLength={20} autoComplete="tel" placeholder="300 123 4567" className={campo} />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-bold">
            Ciudad
            <input name="ciudad" required minLength={2} maxLength={60} autoComplete="address-level2" className={campo} />
          </label>
          <label className="block font-bold">
            Dirección
            <input name="direccion" required minLength={5} maxLength={160} autoComplete="street-address" placeholder="Calle 10 # 5-20, apto 301" className={campo} />
          </label>
        </div>
        <label className="block font-bold">
          Nota <span className="font-normal">(opcional)</span>
          <textarea name="nota" rows={3} maxLength={300} placeholder="Barrio, punto de referencia, horario…" className={campo} />
        </label>

        <fieldset>
          <legend className="font-bold">¿Cómo vas a pagar?</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {([["transferencia", "Transferencia", "Te enviamos los datos por WhatsApp"], ["contraentrega", "Contra entrega", "Pagas cuando recibes"]] as const).map(([valor, titulo, sub]) => (
              <label key={valor} className={`caja block cursor-pointer p-4 has-focus-visible:outline-3 has-focus-visible:outline-blue ${pago === valor ? "bg-yellow" : ""}`}>
                <input type="radio" name="pago" value={valor} checked={pago === valor} onChange={() => setPago(valor)} className="sr-only" />
                <span className="block font-display uppercase">{titulo}</span>
                <span className="block text-sm">{sub}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* honeypot */}
        <input name="web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-0 opacity-0" />
      </div>

      <aside className="caja h-fit space-y-4 p-4 lg:sticky lg:top-28">
        <h2 className="font-display text-xl uppercase">Tu pedido</h2>
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.sku} className="flex items-center gap-3 text-sm">
              <span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden border-2 border-ink">
                <Image src={i.foto} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{i.cantidad} × {i.nombre}</span>
                <span>{i.color} · {i.talla}</span>
              </span>
              <span className="font-bold">{precio(i.precio * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        <ResumenTotales {...t} gratisDesde={gratisDesde} />
        {error && (
          <p role="alert" className="border-2 border-ink bg-pink p-3 text-sm font-bold">
            {error} <Link href="/carrito" className="underline">Revisar carrito</Link>
          </p>
        )}
        <button type="submit" className="boton w-full" disabled={enviando}>
          {enviando ? "Guardando…" : "Enviar pedido"}
        </button>
        <p className="text-xs">Al enviar se guarda tu pedido y se abre WhatsApp para confirmarlo con la tienda. No se cobra nada en línea.</p>
      </aside>
    </form>
  );
}
