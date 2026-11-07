import type { Estado } from "./types.ts";

// Colombia: UTC-5 todo el año (sin horario de verano). "Hoy" y "este mes" se cuentan en hora de Bogotá.
const OFFSET = 5 * 60 * 60 * 1000;
const DIA = 24 * 60 * 60 * 1000;
export const POCO_STOCK = 3;

type PedidoMin = { creado: number; total: number; estado: Estado };
type ProductoMin = { id: string; nombre: string; activo: boolean; variantes: { talla: string; color: string; stock: number }[] };

export const inicioDelDia = (ms: number) => Math.floor((ms - OFFSET) / DIA) * DIA + OFFSET;
export function inicioDelMes(ms: number) {
  const d = new Date(ms - OFFSET);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) + OFFSET;
}

// Ventas = pedidos que el dueño ya confirmó y siguen vivos (confirmado, enviado, entregado).
// Los "nuevos" aún no son venta y los cancelados nunca lo fueron.
const esVenta = (e: Estado) => e === "confirmado" || e === "enviado" || e === "entregado";

export function resumir(pedidos: PedidoMin[], productos: ProductoMin[], ahora: number) {
  const hoy = inicioDelDia(ahora);
  const mes = inicioDelMes(ahora);
  const sumar = (ps: PedidoMin[]) => ps.reduce((s, p) => s + p.total, 0);
  const deHoy = pedidos.filter((p) => p.creado >= hoy);
  const ventas = pedidos.filter((p) => esVenta(p.estado));

  return {
    pedidosHoy: deHoy.length,
    ventasHoy: sumar(ventas.filter((p) => p.creado >= hoy)),
    ventasMes: sumar(ventas.filter((p) => p.creado >= mes)),
    porConfirmar: pedidos.filter((p) => p.estado === "nuevo").length,
    pocoStock: productos
      .filter((p) => p.activo)
      .flatMap((p) => p.variantes.filter((v) => v.stock <= POCO_STOCK).map((v) => ({ id: p.id, nombre: p.nombre, talla: v.talla, color: v.color, stock: v.stock })))
      .sort((a, b) => a.stock - b.stock || a.nombre.localeCompare(b.nombre)),
  };
}
