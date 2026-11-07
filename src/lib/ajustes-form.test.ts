import test from "node:test";
import assert from "node:assert/strict";
import { validarAjustes, type EntradaAjustes } from "./ajustes-form.ts";

const PRE = "https://res.cloudinary.com/demo/";
const base: EntradaAjustes = { nombre: "Barrio", logoUrl: "", whatsapp: "+57 301 702 9648", envio: 12000, envioGratisDesde: 250000, bienvenida: "Hola" };
const prueba = (c: Partial<EntradaAjustes>) => validarAjustes({ ...base, ...c }, PRE);

test("limpia el WhatsApp a solo dígitos", () => {
  const r = prueba({});
  assert.ok("valor" in r && r.valor.whatsapp === "573017029648");
});

test("rechaza lo inválido", () => {
  for (const c of [{ nombre: "x" }, { whatsapp: "123" }, { envio: -1 }, { envio: 10.5 }, { envioGratisDesde: -5 }, { logoUrl: "https://malo.com/l.png" }])
    assert.ok("error" in prueba(c), JSON.stringify(c));
  assert.ok("valor" in prueba({ logoUrl: PRE + "l.png" }));
  assert.ok("valor" in prueba({ envioGratisDesde: 0 }));
});
