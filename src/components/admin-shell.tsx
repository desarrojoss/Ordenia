import Link from "next/link";
import { cerrarSesion } from "@/app/admin/actions";

// listo=false: la sección se construye en una fase posterior (4 = catálogo, 5 = pedidos y configuración)
const NAV = [
  { href: "/admin", texto: "Resumen", listo: true },
  { href: "/admin/productos", texto: "Productos", listo: false },
  { href: "/admin/categorias", texto: "Categorías", listo: false },
  { href: "/admin/pedidos", texto: "Pedidos", listo: false },
  { href: "/admin/configuracion", texto: "Configuración", listo: false },
];

export function AdminShell({ email, demo, children }: { email: string; demo: boolean; children: React.ReactNode }) {
  return (
    <>
      <header className="border-b-2 border-ink bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="font-display text-2xl">
            BARRIO<span className="text-pink">.</span> <span className="text-sm text-yellow">admin</span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="font-bold uppercase underline underline-offset-4">Ver tienda</Link>
            <span className="hidden opacity-70 sm:inline">{email}</span>
            <form action={cerrarSesion}>
              <button className="border-2 border-paper px-3 py-1 font-bold uppercase hover:bg-paper hover:text-ink">Salir</button>
            </form>
          </div>
        </div>
        <nav aria-label="Secciones del admin" className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
          {NAV.map((n) =>
            n.listo ? (
              <Link key={n.href} href={n.href} className="whitespace-nowrap border-2 border-paper px-3 py-1.5 text-sm font-bold uppercase hover:bg-yellow hover:text-ink">
                {n.texto}
              </Link>
            ) : (
              <span key={n.href} aria-disabled className="whitespace-nowrap border-2 border-paper/30 px-3 py-1.5 text-sm font-bold uppercase text-paper/40" title="Próximamente">
                {n.texto}
              </span>
            ),
          )}
        </nav>
      </header>
      {demo && (
        <p className="border-b-2 border-ink bg-yellow px-4 py-2 text-center text-sm font-bold">
          Estás en la demo: puedes probar todo, los cambios se reinician cada noche.
        </p>
      )}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </>
  );
}
