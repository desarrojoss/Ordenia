import type { Metadata } from "next";
import Link from "next/link";
import { EstadoBadge } from "@/components/estado-badge";
import { getPedidosAdmin } from "@/lib/admin-data";
import { fecha, precio } from "@/lib/format";
import { ESTADOS, ETIQUETA } from "@/lib/pedido-estado";
import { numeroPedido } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Pedidos" };

export default async function Pedidos({ searchParams }: PageProps<"/admin/pedidos">) {
  const q = (await searchParams).estado;
  const filtro = ESTADOS.find((e) => e === q);
  const todos = await getPedidosAdmin();
  const pedidos = filtro ? todos.filter((p) => p.estado === filtro) : todos;
  const cuenta = (e: string) => todos.filter((p) => p.estado === e).length;
  const pill = (activa: boolean) => `toque whitespace-nowrap border-2 border-ink px-3 text-sm font-bold uppercase ${activa ? "bg-ink text-white" : "bg-white"}`;

  return (
    <>
      <h1 className="font-display text-3xl uppercase sm:text-4xl">Pedidos</h1>
      <nav aria-label="Filtrar por estado" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2">
        <Link href="/admin/pedidos" className={pill(!filtro)}>Todos ({todos.length})</Link>
        {ESTADOS.map((e) => (
          <Link key={e} href={`/admin/pedidos?estado=${e}`} className={pill(filtro === e)}>
            {ETIQUETA[e]} ({cuenta(e)})
          </Link>
        ))}
      </nav>

      {pedidos.length === 0 ? (
        <p className="caja mt-4 p-6">{filtro ? `No hay pedidos ${ETIQUETA[filtro].toLowerCase()}s.` : "Todavía no hay pedidos. Cuando alguien arme uno en la tienda aparecerá aquí."}</p>
      ) : (
        <ul className="caja mt-4 divide-y-2 divide-ink">
          {pedidos.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/pedidos/${p.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3 hover:bg-yellow/40">
                <span className="w-16 font-display text-lg">{numeroPedido(p.numero)}</span>
                <span className="min-w-0 flex-1 basis-40">
                  <span className="block font-bold">{p.cliente.nombre}</span>
                  <span className="block text-sm">{p.cliente.ciudad} · {fecha(p.creado)}</span>
                </span>
                <span className="font-bold">{precio(p.total)}</span>
                <EstadoBadge estado={p.estado} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
