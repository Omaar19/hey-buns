export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: "Admin" | "Cocinero" | "Mesero";
  sucursalId: number | null;
  sucursalNombre: string | null;
}

export interface AuthRespuesta extends Usuario {
  token: string;
}

export interface Sucursal {
  id: number;
  nombre: string;
  direccion: string;
  telefono: string | null;
  horario: string;
  activa: boolean;
}

export interface Producto {
  id: number;
  categoriaId: number;
  categoria: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  imagenUrl: string | null;
  disponible: boolean;
}

export interface PedidoDetalle {
  producto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  codigoSeguimiento: string | null;
  tipo: "Local" | "Domicilio";
  sucursalId: number;
  sucursal: string;
  mesaNumero: number | null;
  nombreCliente: string;
  telefono: string | null;
  direccion: string | null;
  estado: "Pendiente" | "Listo" | "Entregado" | "Enviado" | "Cancelado";
  total: number;
  fechaCreacion: string;
  notas: string | null;
  detalles: PedidoDetalle[];
}

export interface PedidoCrear {
  tipo: "Local" | "Domicilio";
  sucursalId: number;
  mesaNumero?: number;
  nombreCliente: string;
  telefono?: string;
  direccion?: string;
  notas?: string;
  detalles: { productoId: number; cantidad: number }[];
}

export interface Categoria {
  id: number;
  nombre: string;
}

export interface ProductoGuardar {
  categoriaId: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  imagenUrl?: string;
  disponible: boolean;
}

export interface Empleado {
  id: number;
  nombre: string;
  correo: string;
  rol: "Admin" | "Cocinero" | "Mesero";
  sucursalId: number | null;
  sucursal: string | null;
}

export interface EmpleadoGuardar {
  nombre: string;
  correo: string;
  password?: string;
  rol: "Admin" | "Cocinero" | "Mesero";
  sucursalId?: number | null;
}
