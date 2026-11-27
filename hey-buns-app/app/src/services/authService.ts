import api from "./api";
import { AuthRespuesta } from "../types";

// El login es solo para trabajadores
export const authService = {
  async login(correo: string, password: string): Promise<AuthRespuesta> {
    const res = await api.post<AuthRespuesta>("/auth/login", { correo, password });
    return res.data;
  },
};
