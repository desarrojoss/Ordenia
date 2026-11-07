import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AbrirWhatsapp } from "@/components/abrir-whatsapp";
import { ResumenTotales } from "@/components/resumen-totales";
import { getAjustes } from "@/lib/catalog";
import { getDb } from "@/lib/firebase-admin";
import { precio } from "@/lib/format";
import type { Pedido } from "@/lib/types";
import { mensajePedido, numeroPedido, urlWhatsApp } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Pedido recibido", robots: { index: false } };

export default function PaginaPedido({ params, searchParams }: PageProps<"/pedido/[id]">) {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-8">
      <Suspense fallback={<div className="caja h-64 animate-pulse bg-white/60" aria-hidden />}>
        <Detalle params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Detalle({ params, searchParams }: { params: PageProps<"/pedido/[id]">["params"]; searchParams: PageProps<"/pedido/[id]">["searchParams"] }) {
  const { id } = await params;
  const nuevo = (await searchParams).nuevo === "1";
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) notFound();
  const doc = await getDb().doc(`orders/${id}`).get();
  if (!doc.exists) notFound();
  const p = { id, ...doc.data() } as Pedido;
  const a = await getAjustes();
  const url = urlWhatsApp(a.whatsapp, mensajePedido(p, a.nombre));

  return (
    <>
      {nuevo && <AbrirWhatsapp id={p.id} url={url} />}
      <p className="mt-4 inline-block -rotate-2 border-2 border-ink bg-mint px-3 py-1 text-sm font-bold uppercase">¡Pedido recibido!</p>
      <h1 className="mt-2 font-display text-4xl uppercase sm:text-5xl">Pedido {numeroPedido(p.numero)}</h1>
      <p className="mt-2 text-lg">
        Lo guardamos. Para confirmarlo, envíanos el mensaje por WhatsApp: ahí coordinamos {p.pago === "transferencia" ? "la transferencia" : "la entrega y el pago"}.
      </p>

      <a href={url} className="boton mt-5 w-full bg-mint sm:w-auto" rel="noopener">
        Enviar pedido por WhatsApp
      </a>

      <section className="caja mt-8 space-y-4 p-4">
        <ul className="space-y-3">
          {p.items.map((i) => (
            <li key={`${i.productoId}${i.talla}${i.color}`} className="flex items-center gap-3">
              <span className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden border-2 border-ink">
                <Image src={i.foto} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{i.cantidad} × {i.nombre}</span>
                <span className="text-sm">{i.color} · Talla {i.talla}</span>
              </span>
              <span className="font-bold">{precio(i.precio * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        <ResumenTotales subtotal={p.subtotal} envio={p.envio} total={p.total} gratisDesde={a.envioGratisDesde} />
      </section>

      <section className="caja mt-6 p-4">
        <h2 className="font-display text-xl uppercase">Datos de entrega</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {[
            ["Nombre", p.cliente.nombre],
            ["Teléfono", p.cliente.telefono],
            ["Ciudad", p.cliente.ciudad],
            ["Dirección", p.cliente.direccion],
            ["Pago", p.pago === "transferencia" ? "Transferencia" : "Contra entrega"],
            ...(p.cliente.nota ? [["Nota", p.cliente.nota]] : []),
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-bold uppercase">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Link href="/" className="mt-8 inline-block text-sm font-bold uppercase underline underline-offset-4">← Seguir mirando la tienda</Link>
    </>
  );
}
