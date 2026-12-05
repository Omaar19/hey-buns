import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Encabezado from "../src/components/Encabezado";
import PopIn from "../src/components/PopIn";
import RetroBoton from "../src/components/RetroBoton";
import Texto from "../src/components/Texto";
import { useAuth } from "../src/context/AuthContext";
import { sucursalesService } from "../src/services/sucursalesService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
import { Sucursal } from "../src/types";

// El admin elige con qué sucursal quiere trabajar antes de ver todo lo demás
export default function AdminSucursal() {
  const { usuario, elegirSucursal, logout } = useAuth();
  const router = useRouter();
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setSucursales(await sucursalesService.listar());
      } catch (e) {
        setError(obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  const elegir = (s: Sucursal) => {
    elegirSucursal({ id: s.id, nombre: s.nombre });
    router.replace("/admin-inicio");
  };

  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Administrador" subtitulo={`Hola, ${usuario?.nombre}`} derecha={<RetroBoton titulo="Cerrar sesión" tam="chico" variante="papel" onPress={logout} />} />

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Texto v="titulo" style={{ textAlign: "center", marginBottom: 20 }}>¿A qué sucursal quieres entrar?</Texto>

        {cargando ? <ActivityIndicator size="large" color={colores.marino} /> : null}
        {error ? <Texto style={{ textAlign: "center", color: colores.cereza }}>{error}</Texto> : null}

        {sucursales.map((s) => (
          <PopIn key={s.id} style={{ marginBottom: 14 }}>
            <RetroBoton variante="cielo" tam="grande" onPress={() => elegir(s)}>
              <View style={estilos.fila}>
                <MaterialCommunityIcons name="storefront-outline" size={30} color={colores.marino} />
                <Texto v="boton" style={{ fontSize: 20, flex: 1 }}>{s.nombre}</Texto>
                <MaterialCommunityIcons name="arrow-right" size={22} color={colores.marino} />
              </View>
            </RetroBoton>
          </PopIn>
        ))}
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  fila: { flexDirection: "row", alignItems: "center", gap: 14 },
});
