import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { authService } from "../services/authService";
import { AuthRespuesta, Usuario } from "../types";

interface SucursalActual {
  id: number;
  nombre: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  cargando: boolean;
  // Sucursal con la que se está trabajando: la del empleado, o la que eligió el admin
  sucursalActual: SucursalActual | null;
  elegirSucursal: (sucursal: SucursalActual | null) => void;
  login: (correo: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>(null as any);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [sucursalAdmin, setSucursalAdmin] = useState<SucursalActual | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la app revisa si ya había una sesión guardada
  useEffect(() => {
    (async () => {
      try {
        const guardado = await SecureStore.getItemAsync("usuario");
        if (guardado) setUsuario(JSON.parse(guardado));
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  const login = async (correo: string, password: string) => {
    const respuesta: AuthRespuesta = await authService.login(correo, password);
    const { token, ...datos } = respuesta;
    await SecureStore.setItemAsync("token", token);
    await SecureStore.setItemAsync("usuario", JSON.stringify(datos));
    setSucursalAdmin(null);
    setUsuario(datos);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("usuario");
    setSucursalAdmin(null);
    setUsuario(null);
  };

  // Cocinero y mesero usan siempre su sucursal, el admin la elige al entrar
  const sucursalActual: SucursalActual | null =
    usuario && usuario.rol !== "Admin" && usuario.sucursalId
      ? { id: usuario.sucursalId, nombre: usuario.sucursalNombre ?? "" }
      : sucursalAdmin;

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, sucursalActual, elegirSucursal: setSucursalAdmin, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
