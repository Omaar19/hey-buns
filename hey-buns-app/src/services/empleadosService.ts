import api from "./api";
import { Empleado, EmpleadoGuardar } from "../types";

// Todo esto es solo para el admin
export const empleadosService = {
  async listar(sucursalId?: number | null): Promise<Empleado[]> {
    const res = await api.get<Empleado[]>("/empleados", { params: { sucursalId: sucursalId ?? undefined } });
    return res.data;
  },

  async crear(datos: EmpleadoGuardar): Promise<Empleado> {
    const res = await api.post<Empleado>("/empleados", datos);
    return res.data;
  },

  async actualizar(id: number, datos: EmpleadoGuardar): Promise<Empleado> {
    const res = await api.put<Empleado>(`/empleados/${id}`, datos);
    return res.data;
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/empleados/${id}`);
  },
};
