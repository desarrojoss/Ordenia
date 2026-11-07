import Link from "next/link";
import { getResumen } from "@/lib/admin-data";
import { precio } from "@/lib/format";
import { POCO_STOCK } from "@/lib/resumen";

const MAX_POCO_STOCK = 8;

export default async function Resumen() {
  const r = await getResumen();

  const tarjetas = [
    { titulo: "Pedidos hoy", valor: String(r.pedidosHoy), fondo: "bg-white" },
    { titulo: "Por confirmar", valor: String(r.porConfirmar), fondo: r.porConfirmar > 0 ? "bg-pink" : "bg-white", href: "/admin/pedidos?estado=nuevo" },
    { titulo: "Ventas hoy", valor: precio(r.ventasHoy), fondo: "bg-white" },
    { titulo: "Ventas del mes", valor: precio(r.ventasMes), fondo: "bg-yellow" },
  ];

  return (
    <>
      <h1 className="font-display text-3xl uppercase sm:text-4xl">Resumen</h1>
      <p className="mt-1 text-sm">Las ventas cuentan los pedidos confirmados, enviados y entregados.</p>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tarjetas.map((t) => (
          <div key={t.titulo} className={`caja relative p-4 ${t.fondo}`}>
            <dt className="text-xs font-bold uppercase">
              {t.href ? <Link href={t.href} className="after:absolute after:inset-0 hover:underline">{t.titulo} →</Link> : t.titulo}
            </dt>
            <dd className="mt-2 font-display text-2xl sm:text-3xl">{t.valor}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10" aria-labelledby="poco-stock">
        <h2 id="poco-stock" className="font-display text-2xl uppercase">Poco stock</h2>
        <p className="text-sm">Variantes con {POCO_STOCK} unidades o menos.</p>
        {r.pocoStock.length === 0 ? (
          <p className="caja mt-3 p-4">Todo con buen stock. 👌</p>
        ) : (
          <>
          <ul className="caja mt-3 divide-y-2 divide-ink">
            {r.pocoStock.slice(0, MAX_POCO_STOCK).map((v) => (
              <li key={`${v.id}${v.talla}${v.color}`} className="flex items-center justify-between gap-3 p-3">
                <span>
                  <span className="font-bold">{v.nombre}</span> · {v.color} · {v.talla}
                </span>
                <span className={`border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${v.stock === 0 ? "bg-pink" : "bg-yellow"}`}>
                  {v.stock === 0 ? "Agotado" : `Quedan ${v.stock}`}
                </span>
              </li>
            ))}
          </ul>
          {r.pocoStock.length > MAX_POCO_STOCK && (
            <p className="mt-2 text-sm font-bold">Y {r.pocoStock.length - MAX_POCO_STOCK} variantes más con poco stock.</p>
          )}
          </>
        )}
      </section>
    </>
  );
}
