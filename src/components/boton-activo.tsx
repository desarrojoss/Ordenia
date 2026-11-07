"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { alternarActivo } from "@/app/admin/catalogo-actions";

export function BotonActivo({ id, activo }: { id: string; activo: boolean }) {
  const router = useRouter();
  const [pendiente, empezar] = useTransition();
  return (
    <button
      type="button"
      disabled={pendiente}
      onClick={() =>
        empezar(async () => {
          await alternarActivo(id);
          router.refresh();
        })
      }
      className="min-h-10 border-2 border-ink bg-white px-3 text-sm font-bold uppercase hover:bg-yellow disabled:opacity-50"
    >
      {activo ? "Ocultar" : "Mostrar"}
    </button>
  );
}
