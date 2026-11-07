"use client";

import { useSyncExternalStore } from "react";

// Carrito en localStorage. Solo sirve para mostrar: el servidor recalcula precios y revisa stock al crear el pedido.
export type LineaCarrito = {
  sku: string;
  slug: string;
  nombre: string;
  foto: string;
  talla: string;
  color: string;
  precio: number;
  cantidad: number;
  max: number; // stock al momento de agregar
};

const CLAVE = "ordenia-carrito-v1";
const VACIO: LineaCarrito[] = [];
let lineas: LineaCarrito[] = VACIO;
let cargado = false;
const oyentes = new Set<() => void>();

function leer(): LineaCarrito[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(v) ? v : VACIO;
  } catch {
    return VACIO;
  }
}

function guardar(nuevas: LineaCarrito[]) {
  lineas = nuevas;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevas));
  } catch {} // modo privado o sin espacio: el carrito sigue vivo en memoria
  oyentes.forEach((f) => f());
}

function snapshot() {
  if (!cargado) {
    cargado = true;
    lineas = leer();
  }
  return lineas;
}

function suscribir(cb: () => void) {
  oyentes.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      lineas = leer();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    oyentes.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCarrito() {
  const items = useSyncExternalStore(suscribir, snapshot, () => VACIO);
  return { items, cantidad: items.reduce((s, i) => s + i.cantidad, 0) };
}

/** Agrega una unidad. Devuelve false si ya tiene todas las unidades disponibles. */
export function agregar(l: Omit<LineaCarrito, "cantidad">): boolean {
  const actual = snapshot();
  const ya = actual.find((x) => x.sku === l.sku);
  if (ya && ya.cantidad >= l.max) return false;
  guardar(ya ? actual.map((x) => (x.sku === l.sku ? { ...x, max: l.max, cantidad: x.cantidad + 1 } : x)) : [...actual, { ...l, cantidad: 1 }]);
  return true;
}

export function cambiarCantidad(sku: string, cantidad: number) {
  guardar(
    snapshot()
      .map((x) => (x.sku === sku ? { ...x, cantidad: Math.min(Math.max(cantidad, 0), x.max) } : x))
      .filter((x) => x.cantidad > 0),
  );
}

export const quitar = (sku: string) => guardar(snapshot().filter((x) => x.sku !== sku));
export const vaciar = () => guardar(VACIO);
