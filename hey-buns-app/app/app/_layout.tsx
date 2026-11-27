import { useEffect } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../src/context/AuthContext";

// Pantallas que puede ver cualquiera sin iniciar sesión
const PUBLICAS = ["", "pedir", "login"];

// Pantalla de inicio de cada rol
function inicioDelRol(rol: string, tieneSucursal: boolean): string {
  if (rol === "Cocinero") return "/cocina";
  if (rol === "Mesero") return "/mesero";
  return tieneSucursal ? "/admin-inicio" : "/admin-sucursal";
}

// Cada rol solo puede entrar a sus pantallas
function puedeEntrar(rol: string, ruta: string): boolean {
  if (rol === "Cocinero") return ruta === "cocina";
  if (rol === "Mesero") return ruta === "mesero";
  return ruta.startsWith("admin");
}

function Guardia() {
  const { usuario, cargando, sucursalActual } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (cargando) return;
    const ruta = (segments[0] as string) ?? "";

    // Sin sesión solo se pueden ver las pantallas públicas
    if (!usuario) {
      if (!PUBLICAS.includes(ruta)) router.replace("/");
      return;
    }

    // Con sesión se manda a la pantalla de su rol
    const inicio = inicioDelRol(usuario.rol, sucursalActual !== null);
    if (!puedeEntrar(usuario.rol, ruta)) {
      router.replace(inicio as any);
    } else if (usuario.rol === "Admin" && ruta === "admin-inicio" && !sucursalActual) {
      router.replace("/admin-sucursal");
    }
  }, [usuario, cargando, sucursalActual, segments]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Guardia />
    </AuthProvider>
  );
}
