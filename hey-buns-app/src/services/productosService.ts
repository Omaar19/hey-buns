import api from "./api";
import { Producto, ProductoGuardar } from "../types";

export const productosService = {
  async listar(): Promise<Producto[]> {
    const res = await api.get<Producto[]>("/productos");
    return res.data;
  },

  async obtener(id: number): Promise<Producto> {
    const res = await api.get<Producto>(`/productos/${id}`);
    return res.data;
  },

  // Solo el admin puede crear, editar y eliminar
  async crear(datos: ProductoGuardar): Promise<Producto> {
    const res = await api.post<Producto>("/productos", datos);
    return res.data;
  },

  async actualizar(id: number, datos: ProductoGuardar): Promise<Producto> {
    const res = await api.put<Producto>(`/productos/${id}`, datos);
    return res.data;
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/productos/${id}`);
  },
};
