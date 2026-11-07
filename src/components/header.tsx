import Link from "next/link";
import { getAjustes } from "@/lib/catalog";
import { precio } from "@/lib/format";

export async function Header() {
  const a = await getAjustes();
  const texto = `${a.bienvenida} ✦ Envío gratis desde ${precio(a.envioGratisDesde)} ✦ `;
  return (
    <header className="sticky top-0 z-20">
      <div className="overflow-hidden border-b-2 border-ink bg-yellow py-1.5 text-xs font-bold uppercase" aria-label={a.bienvenida}>
        <div className="marquesina flex w-max whitespace-nowrap" aria-hidden>
          <span className="pr-6">{texto.repeat(3)}</span>
          <span className="pr-6">{texto.repeat(3)}</span>
        </div>
      </div>
      <div className="border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="font-display text-3xl leading-none tracking-tight">
            {a.nombre.toUpperCase()}
            <span className="text-pink">.</span>
          </Link>
          <span className="hidden text-sm font-bold uppercase sm:block">Pedidos por WhatsApp</span>
        </div>
      </div>
    </header>
  );
}
