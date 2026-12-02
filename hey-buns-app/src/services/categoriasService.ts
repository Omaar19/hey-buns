import api from "./api";
import { Categoria } from "../types";

export const categoriasService = {
  async listar(): Promise<Categoria[]> {
    const res = await api.get<Categoria[]>("/categorias");
    return res.data;
  },
};
