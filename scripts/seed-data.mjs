// Datos semilla de la tienda demo "Barrio". Fotos: StockSnap (CC0), se suben a Cloudinary en seed.mjs.
const tallasRopa = ["S", "M", "L", "XL"];
const tallasJean = ["28", "30", "32", "34", "36"];
const unica = ["Única"];

// stock determinista: mezcla de buen stock, poco y agotado para que la demo se vea real
const stockDe = (p, t, c) => [8, 5, 12, 2, 0, 9, 6, 3, 14, 1, 7, 4][(p * 7 + t * 3 + c) % 12];

function variantes(p, slug, tallas, colores) {
  return colores.flatMap((color, c) =>
    tallas.map((talla, t) => ({
      talla, color, stock: stockDe(p, t, c),
      sku: `${slug}-${color}-${talla}`.toUpperCase().replace(/[^A-Z0-9]+/g, "-"),
    })),
  );
}

export const categorias = [
  { id: "hoodies", nombre: "Hoodies", slug: "hoodies", orden: 1 },
  { id: "camisetas", nombre: "Camisetas y camisas", slug: "camisetas", orden: 2 },
  { id: "chaquetas", nombre: "Chaquetas", slug: "chaquetas", orden: 3 },
  { id: "pantalones", nombre: "Pantalones", slug: "pantalones", orden: 4 },
  { id: "gorras", nombre: "Gorras", slug: "gorras", orden: 5 },
  { id: "tenis", nombre: "Tenis", slug: "tenis", orden: 6 },
];

const base = [
  ["hoodie-graffiti", "Hoodie Graffiti Oversize", "Hoodie oversize de algodón grueso con capucha amplia y bolsillo canguro. Corte holgado, de los que se ven bien en cualquier esquina del barrio.", "hoodies", 139900, ["03VHGM3VIB", "XZCLXHGALF"], tallasRopa, ["Azul", "Negro"]],
  ["hoodie-niebla", "Hoodie Niebla", "Hoodie gris suave por dentro, ideal para las mañanas frías. Capucha doble y cordón plano.", "hoodies", 129900, ["B1CD3921D5", "QV79SWW53S"], tallasRopa, ["Gris", "Arena"]],
  ["hoodie-total-black", "Hoodie Total Black", "Negro de pies a cabeza. Capucha grande, puños reforzados y tela que no se deforma con los lavados.", "hoodies", 134900, ["UGI1DQUSBS", "CA09F37D61"], tallasRopa, ["Negro"]],
  ["camiseta-grafica", "Camiseta Gráfica Blanca", "Camiseta de algodón peinado con estampado frontal. Corte recto y cuello reforzado.", "camisetas", 69900, ["PLFB4I53U4", "DDAA823B04"], tallasRopa, ["Blanco", "Negro"]],
  ["camisa-lenador", "Camisa Leñador Cuadros", "Camisa de franela a cuadros, se usa sola o abierta sobre una camiseta. Botones metálicos y bolsillo en el pecho.", "camisetas", 89900, ["381E9A13D0", "4B5U95JDWJ"], tallasRopa, ["Rojo", "Azul"]],
  ["chaqueta-puffer", "Chaqueta Puffer", "Chaqueta acolchada ligera con relleno térmico. Cierre completo y bolsillos con cremallera.", "chaquetas", 219900, ["59PV3K0KF8", "F9JIZ1ZPOT"], tallasRopa, ["Negro", "Azul"]],
  ["cortavientos-rojo", "Cortavientos Rojo Fuego", "Cortavientos impermeable con capucha ajustable. Liviano, se guarda en la mochila.", "chaquetas", 169900, ["T2SYYQPB9I", "9Y2FBEHLCT"], tallasRopa, ["Rojo"]],
  ["chaqueta-denim", "Chaqueta Denim con Capucha", "Chaqueta de denim lavado con capucha. Bolsillos frontales y costuras contrastadas.", "chaquetas", 189900, ["H49XLE2MOM", "R0C7A5M4WB"], tallasRopa, ["Azul"]],
  ["jean-clasico", "Jean Azul Clásico", "Jean de corte recto en denim resistente. Cinco bolsillos y cierre de botón.", "pantalones", 119900, ["BCRQWOTPWM", "VM5QPG2JT1", "UNVCFEO2HD"], tallasJean, ["Azul"]],
  ["jean-rotos", "Jean Rotos Sky", "Jean ajustado con rotos en las rodillas y lavado claro. Con elastano para moverte cómodo.", "pantalones", 129900, ["Q00JK0KAAZ", "BD31KHIDA7"], tallasJean, ["Azul claro", "Negro"]],
  ["gorra-dope", "Gorra Snapback Dope", "Gorra snapback de visera plana con bordado frontal. Ajuste de plástico atrás.", "gorras", 59900, ["RI84WJYDVA"], unica, ["Azul", "Negro"]],
  ["gorra-trucker", "Gorra Trucker Gris", "Gorra trucker con malla trasera para el calor. Visera curva.", "gorras", 54900, ["QIJ4BAZL2D"], unica, ["Gris", "Negro"]],
  ["tenis-urbanos", "Tenis Urbanos Gris", "Tenis de uso diario con suela de espuma y malla transpirable.", "tenis", 249900, ["BVJ82E1ILO"], ["38", "39", "40", "41", "42", "43"], ["Gris"]],
  ["tenis-skate", "Tenis Skate Negro", "Tenis de lona y suela vulcanizada, de los que aguantan el skate y la calle.", "tenis", 229900, ["9EBTRPN0IA", "3K5S13RPLL"], ["38", "39", "40", "41", "42", "43"], ["Negro", "Blanco"]],
];

export const productos = base.map(([slug, nombre, descripcion, categoriaId, precio, fotoIds, tallas, colores], p) => ({
  id: slug, slug, nombre, descripcion, categoriaId, precio, fotoIds, activo: true,
  variantes: variantes(p, slug, tallas, colores),
  creado: Date.UTC(2026, 10, 1) + p * 86_400_000,
}));

export const settings = {
  nombre: "Barrio",
  logoUrl: "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_DEMO || "573017029648",
  envio: 12000,
  envioGratisDesde: 250000,
  bienvenida: "Ropa de calle hecha para el barrio. Elige, arma tu pedido y te escribimos por WhatsApp.",
};
