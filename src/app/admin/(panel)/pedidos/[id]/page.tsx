import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CambiarEstado } from "@/components/cambiar-estado";
import { EstadoBadge } from "@/components/estado-badge";
import { ResumenTotales } from "@/components/resumen-totales";
import { getPedidoAdmin } from "@/lib/admin-data";
import { fecha, precio } from "@/lib/format";
import { telefonoWa } from "@/lib/pedido-estado";
import { numeroPedido } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Pedido" };

export default async function DetallePedido({ params }: PageProps<"/admin/pedidos/[id]">) {
  const p = await getPedidoAdmin((await params).id);
  if (!p) notFound();
  const c = p.cliente;

  return (
    <>
      <Link href="/admin/pedidos" className="toque text-sm font-bold uppercase underline underline-offset-4">← Pedidos</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl uppercase sm:text-4xl">Pedido {numeroPedido(p.numero)}</h1>
        <EstadoBadge estado={p.estado} />
      </div>
      <p className="mt-1 text-sm">{fecha(p.creado)} · {p.pago === "transferencia" ? "Transferencia" : "Contra entrega"}</p>

      <section className="caja mt-6 space-y-3 p-4" aria-labelledby="estado">
        <h2 id="estado" className="font-display text-xl uppercase">Estado</h2>
        {p.estado === "nuevo" && <p className="text-sm">Al confirmar se descuenta el stock de cada prenda.</p>}
        {p.stockDescontado && p.estado !== "cancelado" && <p className="text-sm">El stock de este pedido ya se descontó.</p>}
        <CambiarEstado id={p.id} estado={p.estado} />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="caja space-y-4 p-4" aria-labelledby="items">
          <h2 id="items" className="font-display text-xl uppercase">Prendas</h2>
          <ul className="space-y-3">
            {p.items.map((i) => (
              <li key={`${i.productoId}${i.talla}${i.color}`} className="flex items-center gap-3">
                <span className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden border-2 border-ink bg-paper">
                  {i.foto && <Image src={i.foto} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{i.cantidad} × {i.nombre}</span>
                  <span className="text-sm">{i.color} · Talla {i.talla} · {precio(i.precio)} c/u</span>
                </span>
                <span className="font-bold">{precio(i.precio * i.cantidad)}</span>
              </li>
            ))}
          </ul>
          <ResumenTotales subtotal={p.subtotal} envio={p.envio} total={p.total} gratisDesde={0} />
        </section>

        <section className="caja h-fit space-y-3 p-4" aria-labelledby="cliente">
          <h2 id="cliente" className="font-display text-xl uppercase">Cliente</h2>
          <dl className="space-y-2 text-sm">
            {([["Nombre", c.nombre], ["Teléfono", c.telefono], ["Ciudad", c.ciudad], ["Dirección", c.direccion], ...(c.nota ? [["Nota", c.nota]] : [])] as string[][]).map(([k, v]) => (
              <div key={k}>
                <dt className="font-bold uppercase">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <a href={`https://wa.me/${telefonoWa(c.telefono)}`} rel="noopener" className="boton w-full bg-mint">Escribirle por WhatsApp</a>
        </section>
      </div>
    </>
  );
}
