// Color de la muestra (swatch) para cada nombre de color del catálogo.
const HEX: Record<string, string> = {
  Negro: "#111111", Blanco: "#ffffff", Gris: "#9ca3af", Arena: "#d8c9a8",
  Azul: "#2b4eff", "Azul claro": "#8ec5ff", Rojo: "#e5252a",
};
export const hexDe = (color: string) => HEX[color] ?? "#cccccc";
