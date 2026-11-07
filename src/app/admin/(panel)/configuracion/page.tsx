import type { Metadata } from "next";
import { AjustesForm } from "@/components/ajustes-form";
import { getAjustesAdmin } from "@/lib/admin-data";
import { esDemo, requireAdmin } from "@/lib/auth-server";

export const metadata: Metadata = { title: "Configuración" };

export default async function Configuracion() {
  const [ajustes, admin] = await Promise.all([getAjustesAdmin(), requireAdmin()]);
  return (
    <>
      <h1 className="font-display text-4xl uppercase">Configuración</h1>
      <p className="mt-1 text-sm">Datos de la tienda que ven tus clientes.</p>
      <AjustesForm key={JSON.stringify(ajustes)} inicial={ajustes} demo={esDemo(admin.email)} />
    </>
  );
}
