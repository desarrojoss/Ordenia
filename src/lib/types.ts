export type Variante = { talla: string; color: string; stock: number; sku: string };

export type Producto = {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  categoriaId: string;
  precio: number; // COP
  fotos: string[];
  activo: boolean;
  variantes: Variante[];
  creado: number; // ms epoch
};

export type Categoria = { id: string; nombre: string; slug: string; orden: number };

export type Ajustes = {
  nombre: string;
  logoUrl: string;
  whatsapp: string;
  envio: number;
  envioGratisDesde: number;
  bienvenida: string;
};

export type Pago = "transferencia" | "contraentrega";
export type Estado = "nuevo" | "confirmado" | "enviado" | "entregado" | "cancelado";

export type ItemPedido = {
  productoId: string;
  nombre: string;
  talla: string;
  color: string;
  cantidad: number;
  precio: number; // unitario, COP, el del servidor al crear el pedido
  foto: string;
};

export type Pedido = {
  id: string;
  numero: number;
  cliente: { nombre: string; telefono: string; ciudad: string; direccion: string; nota: string };
  items: ItemPedido[];
  subtotal: number;
  envio: number;
  total: number;
  pago: Pago;
  estado: Estado;
  creado: number;
  stockDescontado?: boolean; // true una vez confirmado: así se sabe si al cancelar hay que devolverlo
};
