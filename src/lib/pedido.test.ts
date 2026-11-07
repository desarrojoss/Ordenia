import test from "node:test";
import assert from "node:assert/strict";
import { calcularTotales } from "./totales.ts";
import { mensajePedido, numeroPedido, urlWhatsApp } from "./whatsapp.ts";
import type { Pedido } from "./types.ts";

test("envío fijo bajo el umbral, gratis desde el umbral, cero si está vacío", () => {
  assert.deepEqual(calcularTotales([{ precio: 100_000, cantidad: 2 }], 12_000, 250_000), { subtotal: 200_000, envio: 12_000, total: 212_000 });
  assert.equal(calcularTotales([{ precio: 125_000, cantidad: 2 }], 12_000, 250_000).envio, 0);
  assert.equal(calcularTotales([], 12_000, 250_000).total, 0);
  assert.equal(calcularTotales([{ precio: 999_999, cantidad: 1 }], 12_000, 0).envio, 12_000); // 0 = nunca gratis
});

const pedido: Pedido = {
  id: "x", numero: 7, subtotal: 139_900, envio: 12_000, total: 151_900, pago: "contraentrega", estado: "nuevo", creado: 0,
  cliente: { nombre: "Ana", telefono: "3001234567", ciudad: "Barranquilla", direccion: "Calle 1 # 2-3", nota: "" },
  items: [{ productoId: "h", nombre: "Hoodie", talla: "M", color: "Azul", cantidad: 1, precio: 139_900, foto: "" }],
};

test("el mensaje de WhatsApp lleva número, variantes, total y datos", () => {
  assert.equal(numeroPedido(7), "#0007");
  const m = mensajePedido(pedido, "Barrio");
  for (const t of ["#0007", "Hoodie (Azul, talla M)", "151.900", "Barranquilla", "Contra entrega"]) assert.ok(m.includes(t), t);
  assert.ok(!m.includes("Nota:"));
});

test("la URL de wa.me limpia el número y codifica el texto", () => {
  assert.equal(urlWhatsApp("+57 301 702-9648", "hola & adiós"), "https://wa.me/573017029648?text=hola%20%26%20adi%C3%B3s");
});
