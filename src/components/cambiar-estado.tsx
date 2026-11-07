"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cambiarEstado } from "@/app/admin/pedidos-actions";
import { ETIQUETA, TRANSICIONES } from "@/lib/pedido-estado";
import type { Estado } from "@/lib/types";

export function CambiarEstado({ id, estado }: { id: string; estado: Estado }) {
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const siguientes = TRANSICIONES[estado];

  if (siguientes.length === 0) return <p className="text-sm font-bold">Este pedido ya está {ETIQUETA[estado].toLowerCase()}: no se puede cambiar.</p>;

  async function ir(nuevo: Estado) {
    if (nuevo === "cancelado" && !confirm("¿Cancelar este pedido? Si ya estaba confirmado, el stock vuelve al catálogo.")) return;
    setOcupado(true);
    setError("");
    const r = await cambiarEstado(id, nuevo).catch(() => ({ ok: false as const, error: "No pudimos conectar. Intenta de nuevo." }));
    if (!r.ok) setError(r.error);
    else router.refresh();
    setOcupado(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {siguientes.map((s) => (
          <button
            key={s}
            type="button"
            disabled={ocupado}
            onClick={() => ir(s)}
            className={`boton ${s === "cancelado" ? "bg-white" : ""}`}
          >
            {s === "cancelado" ? "Cancelar pedido" : `Marcar ${ETIQUETA[s].toLowerCase()}`}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="border-2 border-ink bg-pink p-3 text-sm font-bold">{error}</p>}
    </div>
  );
}
