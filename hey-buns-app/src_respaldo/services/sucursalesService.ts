import api from "./api";
import { Sucursal } from "../types";

export const sucursalesService = {
  async listar(): Promise<Sucursal[]> {
    const res = await api.get<Sucursal[]>("/sucursales");
    return res.data;
  },
};
