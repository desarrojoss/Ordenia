import test from "node:test";
import assert from "node:assert/strict";
import { inicioDelDia, inicioDelMes, resumir } from "./resumen.ts";

const bogota = (iso: string) => Date.parse(iso + "-05:00"); // hora de Colombia

test("el día y el mes se cortan a medianoche de Colombia, no de UTC", () => {
  const ahora = bogota("2026-11-07T22:30:00"); // ya es 8 nov en UTC
  assert.equal(inicioDelDia(ahora), bogota("2026-11-07T00:00:00"));
  assert.equal(inicioDelMes(ahora), bogota("2026-11-01T00:00:00"));
  assert.equal(inicioDelDia(bogota("2026-11-07T00:00:00")), bogota("2026-11-07T00:00:00"));
});

test("resume pedidos, ventas y poco stock", () => {
  const ahora = bogota("2026-11-07T15:00:00");
  const pedidos = [
    { creado: bogota("2026-11-07T09:00:00"), total: 100, estado: "confirmado" as const },
    { creado: bogota("2026-11-07T10:00:00"), total: 50, estado: "nuevo" as const },
    { creado: bogota("2026-11-07T11:00:00"), total: 70, estado: "cancelado" as const },
    { creado: bogota("2026-11-02T11:00:00"), total: 200, estado: "entregado" as const },
    { creado: bogota("2026-10-31T23:59:00"), total: 999, estado: "entregado" as const }, // mes anterior
  ];
  const productos = [
    { id: "a", nombre: "Hoodie", activo: true, variantes: [{ talla: "M", color: "Azul", stock: 2 }, { talla: "L", color: "Azul", stock: 9 }] },
    { id: "b", nombre: "Oculto", activo: false, variantes: [{ talla: "M", color: "Azul", stock: 0 }] },
  ];
  const r = resumir(pedidos, productos, ahora);
  assert.equal(r.pedidosHoy, 3);
  assert.equal(r.ventasHoy, 100);
  assert.equal(r.ventasMes, 300);
  assert.equal(r.porConfirmar, 1);
  assert.deepEqual(r.pocoStock.map((x) => `${x.nombre} ${x.talla} ${x.stock}`), ["Hoodie M 2"]);
});
