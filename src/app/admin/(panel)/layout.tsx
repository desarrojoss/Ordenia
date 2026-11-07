import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin-shell";
import { esDemo, requireAdmin } from "@/lib/auth-server";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };

// La sesión se lee en la petición, así que va detrás de Suspense y bloquea todo lo protegido hasta verificarla.
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-8 font-bold uppercase" role="status">Cargando…</p>}>
      <Protegido>{children}</Protegido>
    </Suspense>
  );
}

async function Protegido({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <AdminShell email={admin.email ?? ""} demo={esDemo(admin.email)}>
      {children}
    </AdminShell>
  );
}
