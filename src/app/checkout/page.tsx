import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getAjustes } from "@/lib/catalog";

export const metadata: Metadata = { title: "Finalizar pedido" };

export default async function Checkout() {
  const a = await getAjustes();
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8">
      <h1 className="font-display text-4xl uppercase">Finalizar pedido</h1>
      <CheckoutForm envio={a.envio} gratisDesde={a.envioGratisDesde} />
    </main>
  );
}
