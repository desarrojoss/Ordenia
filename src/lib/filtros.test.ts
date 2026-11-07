import test from "node:test";
import assert from "node:assert/strict";
import { filtrarProductos, leerFiltros } from "./filtros.ts";
import type { Producto } from "./types.ts";

const p = (id: string, precio: number, vs: [string, string, number][], extra: Partial<Producto> = {}): Producto => ({
  id, slug: id, nombre: id, descripcion: "", categoriaId: "a", precio, fotos: [], activo: true, creado: precio,
  variantes: vs.map(([talla, color, stock]) => ({ talla, color, stock, sku: id })), ...extra,
});
const ps = [
  p("hoodie", 100, [["M", "Negro", 3], ["L", "Azul", 0]], { nombre: "Hoodie Niebla" }),
  p("gorra", 50, [["Única", "Azul", 2]]),
  p("oculto", 10, [["M", "Negro", 5]], { activo: false }),
];
const f = (sp: Record<string, string | string[]>) => filtrarProductos(ps, leerFiltros(sp)).map((x) => x.id);

test("oculta inactivos y ordena por nuevos por defecto", () => assert.deepEqual(f({}), ["hoodie", "gorra"]));
test("talla y color coinciden en la misma variante con stock", () => {
  assert.deepEqual(f({ talla: "L", color: "Azul" }), []); // L/Azul existe pero sin stock
  assert.deepEqual(f({ talla: "M", color: "Negro" }), ["hoodie"]);
});
test("busca sin tildes ni mayúsculas", () => assert.deepEqual(f({ q: "NIEBLA" }), ["hoodie"]));
test("rango de precio y orden", () => {
  assert.deepEqual(f({ max: "60" }), ["gorra"]);
  assert.deepEqual(f({ orden: "precio-asc" }), ["gorra", "hoodie"]);
});
