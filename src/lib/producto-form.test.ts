import test from "node:test";
import assert from "node:assert/strict";
import { skuDe, slugificar, validarProducto, type EntradaProducto } from "./producto-form.ts";

const PRE = "https://res.cloudinary.com/demo/";
const base: EntradaProducto = {
  nombre: "Hoodie Niebla", descripcion: "", categoriaId: "hoodies", precio: 129900, activo: true,
  fotos: [PRE + "a.jpg"], variantes: [{ talla: "M", color: "Gris", stock: 3 }],
};
const err = (cambio: Partial<EntradaProducto>) => {
  const r = validarProducto({ ...base, ...cambio }, ["hoodies"], PRE);
  return "error" in r ? r.error : null;
};

test("slug y sku sin tildes ni símbolos", () => {
  assert.equal(slugificar("  Camiseta Gráfica — Blanca! "), "camiseta-grafica-blanca");
  assert.equal(skuDe("hoodie", "Azul claro", "XL"), "HOODIE-AZUL-CLARO-XL");
});

test("acepta un producto válido y limpia espacios", () => {
  const r = validarProducto({ ...base, nombre: "  Hoodie  " }, ["hoodies"], PRE);
  assert.ok("valor" in r && r.valor.nombre === "Hoodie");
});

test("rechaza lo inválido", () => {
  assert.match(err({ nombre: "a" })!, /nombre/);
  assert.match(err({ categoriaId: "x" })!, /categoría/);
  assert.match(err({ precio: 500 })!, /precio/);
  assert.match(err({ precio: 1999.5 })!, /precio/);
  assert.match(err({ fotos: [] })!, /foto/);
  assert.match(err({ fotos: ["https://malo.com/x.jpg"] })!, /foto/); // fuera de nuestro Cloudinary
  assert.match(err({ variantes: [] })!, /variante/);
  assert.match(err({ variantes: [{ talla: "M", color: "Gris", stock: -1 }] })!, /stock/);
  assert.match(err({ variantes: [{ talla: "M", color: "Gris", stock: 1 }, { talla: "m", color: "gris", stock: 2 }] })!, /repetida/);
});
