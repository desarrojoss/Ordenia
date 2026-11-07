"use client";

import { useEffect } from "react";

// Tras crear el pedido abre WhatsApp una sola vez (navegación normal, sin popup, para que no la bloqueen).
export function AbrirWhatsapp({ id, url }: { id: string; url: string }) {
  useEffect(() => {
    const clave = `ordenia-wa-${id}`;
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, "1");
    } catch {}
    const t = setTimeout(() => window.location.assign(url), 1800);
    return () => clearTimeout(t);
  }, [id, url]);

  return (
    <p role="status" className="border-2 border-ink bg-mint p-3 text-sm font-bold">
      Abriendo WhatsApp para confirmar tu pedido… Si no se abre solo, usa el botón verde.
    </p>
  );
}
