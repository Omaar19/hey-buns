import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Fredoka_600SemiBold, Fredoka_700Bold } from "@expo-google-fonts/fredoka";
import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { CarritoProvider } from "../src/context/CarritoContext";
import { ToastProvider } from "../src/components/Toast";
import { colores } from "../src/theme/tema";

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
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.crema } }} />;
}

export default function RootLayout() {
  // Se cargan las fuentes del diseño antes de mostrar la app
  const [fuentesListas] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!fuentesListas) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: colores.crema }}>
        <ActivityIndicator size="large" color={colores.marino} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <CarritoProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <Guardia />
        </ToastProvider>
      </CarritoProvider>
    </AuthProvider>
  );
}
