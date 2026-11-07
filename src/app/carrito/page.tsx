import type { Metadata } from "next";
import { CarritoVista } from "@/components/carrito-vista";
import { getAjustes } from "@/lib/catalog";

export const metadata: Metadata = { title: "Carrito" };

export default async function Carrito() {
  const a = await getAjustes();
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-4xl uppercase">Tu carrito</h1>
      <CarritoVista envio={a.envio} gratisDesde={a.envioGratisDesde} />
    </main>
  );
}
