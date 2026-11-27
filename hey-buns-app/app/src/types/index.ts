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
