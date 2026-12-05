import { useRef } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { useCarrito } from "../src/context/CarritoContext";
import { sucursalesService } from "../src/services/sucursalesService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
import { leerQrMesa } from "../src/utils/qr";

// Pedir en el local: se escanea el QR de la mesa, que trae la sucursal y el número de mesa
export default function Escanear() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { elegirMesa } = useCarrito();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const ocupado = useRef(false); // evita leer el mismo QR muchas veces seguidas

  // Muestra un aviso y vuelve a permitir escanear al cerrarlo
  const avisar = (titulo: string, mensaje: string) => {
    Alert.alert(titulo, mensaje, [{ text: "OK", onPress: () => (ocupado.current = false) }]);
  };

  const alLeer = async ({ data }: { data: string }) => {
    if (ocupado.current) return;
    ocupado.current = true;

    const mesa = leerQrMesa(data);
    if (!mesa) {
      avisar("QR no válido", "Ese código no es de una mesa de Hey Buns");
      return;
    }

    try {
      const sucursales = await sucursalesService.listar();
      const sucursal = sucursales.find((s) => s.id === mesa.sucursalId);
      if (!sucursal) {
        avisar("QR no válido", "La sucursal de ese código no existe");
        return;
      }
      elegirMesa({ id: sucursal.id, nombre: sucursal.nombre }, mesa.mesa);
      router.replace("/menu");
    } catch (e) {
      avisar("No se pudo leer el QR", obtenerMensajeError(e));
    }
  };

  if (!permiso) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" color={colores.marino} />
      </View>
    );
  }

  if (!permiso.granted) {
    return (
      <View style={estilos.centro}>
        <RetroTarjeta style={{ alignSelf: "stretch" }} interior={{ padding: 20, alignItems: "center" }}>
          <MaterialCommunityIcons name="camera-outline" size={44} color={colores.marino} />
          <Texto v="retro" style={{ marginVertical: 10, textAlign: "center" }}>Necesitamos tu cámara</Texto>
          <Texto v="suave" style={{ textAlign: "center", marginBottom: 16 }}>Para leer el QR de tu mesa y saber dónde llevarte tu pedido</Texto>
          <RetroBoton titulo="Dar permiso de cámara" onPress={pedirPermiso} style={{ alignSelf: "stretch" }} />
          <RetroBoton titulo="Volver" variante="papel" tam="chico" onPress={() => router.back()} style={{ marginTop: 14 }} />
        </RetroTarjeta>
      </View>
    );
  }

  return (
    <View style={estilos.contenedor}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={alLeer}
      />

      <View style={[estilos.arriba, { top: insets.top + 20 }]}>
        <View style={estilos.cartel}>
          <Texto v="retro" style={{ fontSize: 17 }}>Escanea el QR de tu mesa</Texto>
        </View>
      </View>

      <View style={estilos.marco} />

      <View style={[estilos.abajo, { bottom: insets.bottom + 24 }]}>
        <RetroBoton titulo="Volver" variante="papel" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#000" },
  centro: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colores.crema },
  arriba: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  cartel: { backgroundColor: colores.papel, borderWidth: 3, borderColor: colores.marino, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 16 },
  marco: { position: "absolute", top: "30%", alignSelf: "center", width: 240, height: 240, borderWidth: 4, borderColor: colores.cielo, borderRadius: 20 },
  abajo: { position: "absolute", left: 24, right: 24 },
});
