import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import Encabezado from "../src/components/Encabezado";
import PopIn from "../src/components/PopIn";
import RetroBoton from "../src/components/RetroBoton";
import Texto from "../src/components/Texto";
import { useCarrito } from "../src/context/CarritoContext";
import { sucursalesService } from "../src/services/sucursalesService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
import { Sucursal } from "../src/types";

// Paso 1 del pedido a domicilio: elegir la sucursal
export default function Domicilio() {
  const router = useRouter();
  const { elegirSucursal } = useCarrito();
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
    router.push("/menu");
  };

  return (
    <View style={estilos.pantalla}>
      <Encabezado
        titulo="Pedir a domicilio"
        subtitulo="¿Desde qué sucursal quieres pedir?"
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <ScrollView contentContainerStyle={estilos.contenido}>
        {cargando ? <ActivityIndicator size="large" color={colores.marino} /> : null}
        {error ? <Texto style={{ textAlign: "center", color: colores.cereza }}>{error}</Texto> : null}

        {sucursales.map((s) => (
          <PopIn key={s.id} style={{ marginBottom: 14 }}>
            <RetroBoton variante="papel" tam="grande" onPress={() => elegir(s)}>
              <View style={estilos.fila}>
                <View style={estilos.icono}>
                  <MaterialCommunityIcons name="storefront-outline" size={26} color={colores.marino} />
                </View>
                <View style={{ flex: 1 }}>
                  <Texto v="boton" style={{ fontSize: 20 }}>{s.nombre}</Texto>
                  <Texto v="suave">Horario: {s.horario}</Texto>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={colores.marino} />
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
  contenido: { padding: 20 },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  icono: { width: 46, height: 46, borderRadius: 12, backgroundColor: colores.cielo, borderWidth: 2, borderColor: colores.marino, alignItems: "center", justifyContent: "center" },
});
