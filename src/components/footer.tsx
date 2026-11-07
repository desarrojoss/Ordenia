import { getAjustes } from "@/lib/catalog";

export async function Footer() {
  const a = await getAjustes();
  return (
    <footer className="mt-16 border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-2xl">
          {a.nombre.toUpperCase()}
          <span className="text-pink">.</span>
        </p>
        <p className="max-w-sm opacity-80">Armas el pedido aquí y nos llega por WhatsApp. Pagas por transferencia o contra entrega.</p>
        <p className="opacity-60">Tienda demo hecha con Ordenia · DesarroJoss</p>
      </div>
    </footer>
  );
}
