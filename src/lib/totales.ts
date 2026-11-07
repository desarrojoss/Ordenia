export type Linea = { precio: number; cantidad: number };

// Envío gratis desde cierto monto (0 = nunca es gratis); carrito vacío no paga envío.
export function calcularTotales(items: Linea[], envioFijo: number, gratisDesde: number) {
  const subtotal = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const envio = subtotal === 0 || (gratisDesde > 0 && subtotal >= gratisDesde) ? 0 : envioFijo;
  return { subtotal, envio, total: subtotal + envio };
}
