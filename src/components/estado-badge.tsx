import { ETIQUETA } from "@/lib/pedido-estado";
import type { Estado } from "@/lib/types";

const COLOR: Record<Estado, string> = {
  nuevo: "bg-pink",
  confirmado: "bg-yellow",
  enviado: "bg-blue text-white",
  entregado: "bg-mint",
  cancelado: "bg-paper text-ink/60 line-through",
};

export function EstadoBadge({ estado }: { estado: Estado }) {
  return <span className={`inline-block border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${COLOR[estado]}`}>{ETIQUETA[estado]}</span>;
}
