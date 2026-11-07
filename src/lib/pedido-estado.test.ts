import test from "node:test";
import assert from "node:assert/strict";
import { ESTADOS, TRANSICIONES, accionStock, telefonoWa } from "./pedido-estado.ts";

test("flujo de estados: solo avanza en orden y se cancela antes de entregar", () => {
  assert.deepEqual(TRANSICIONES.nuevo, ["confirmado", "cancelado"]);
  assert.ok(!TRANSICIONES.nuevo.includes("enviado")); // no se salta la confirmación
  assert.deepEqual(TRANSICIONES.entregado, []);
  assert.deepEqual(TRANSICIONES.cancelado, []);
  assert.equal(Object.keys(TRANSICIONES).length, ESTADOS.length);
});

test("el stock se descuenta al confirmar y se devuelve solo si ya se había descontado", () => {
  assert.equal(accionStock("confirmado", false), "descontar");
  assert.equal(accionStock("confirmado", true), "nada"); // nunca dos veces
  assert.equal(accionStock("cancelado", true), "devolver");
  assert.equal(accionStock("cancelado", false), "nada"); // cancelar un pedido nuevo no toca el stock
  assert.equal(accionStock("enviado", true), "nada");
});

test("teléfono del cliente para wa.me", () => {
  assert.equal(telefonoWa("300 123 4567"), "573001234567");
  assert.equal(telefonoWa("+57 300-123-4567"), "573001234567");
  assert.equal(telefonoWa("6015551234"), "6015551234"); // fijo: no se inventa el indicativo
});
