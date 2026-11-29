import api from "./api";
import { Pedido, PedidoCrear } from "../types";

export const pedidosService = {
  // Cliente (sin sesión)
  async crear(datos: PedidoCrear): Promise<Pedido> {
    const res = await api.post<Pedido>("/pedidos", datos);
    return res.data;
  },

  async seguimiento(codigo: string): Promise<Pedido> {
    const res = await api.get<Pedido>(`/pedidos/seguimiento/${codigo}`);
    return res.data;
  },

  async cancelar(codigo: string): Promise<Pedido> {
    const res = await api.put<Pedido>(`/pedidos/seguimiento/${codigo}/cancelar`);
    return res.data;
  },

  // Personal: el cocinero recibe los pendientes, el mesero los listos, el admin lo que pida
  async listar(sucursalId?: number, estado?: string): Promise<Pedido[]> {
    const res = await api.get<Pedido[]>("/pedidos", { params: { sucursalId, estado } });
    return res.data;
  },

  async marcarListo(id: number): Promise<Pedido> {
    const res = await api.put<Pedido>(`/pedidos/${id}/listo`);
    return res.data;
  },

  async completar(id: number): Promise<Pedido> {
    const res = await api.put<Pedido>(`/pedidos/${id}/completar`);
    return res.data;
  },
};
