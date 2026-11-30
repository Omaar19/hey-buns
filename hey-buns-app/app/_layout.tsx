import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { CarritoProvider } from "../src/context/CarritoContext";

// Pantallas que puede ver cualquiera sin iniciar sesión (el cliente)
const PUBLICAS = ["", "pedir", "login", "domicilio", "menu", "carrito", "datos", "seguimiento", "escanear"];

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

  // Stack permite ir hacia atrás con el botón de volver del celular
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CarritoProvider>
        <Guardia />
      </CarritoProvider>
    </AuthProvider>
  );
}
