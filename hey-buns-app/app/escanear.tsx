import { useRef } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useCarrito } from "../src/context/CarritoContext";
import { sucursalesService } from "../src/services/sucursalesService";
import { leerQrMesa } from "../src/utils/qr";
import { obtenerMensajeError } from "../src/utils/errores";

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
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!permiso.granted) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.mensaje}>Necesitamos usar la cámara para leer el QR de tu mesa</Text>
        <TouchableOpacity style={estilos.boton} onPress={pedirPermiso}>
          <Text style={estilos.textoBoton}>Dar permiso de cámara</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>Volver</Text>
        </TouchableOpacity>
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

      <View style={[estilos.arriba, { top: insets.top + 24 }]}>
        <Text style={estilos.titulo}>Escanea el QR de tu mesa</Text>
      </View>

      <View style={estilos.marco} />

      <TouchableOpacity style={[estilos.botonVolver, { bottom: insets.bottom + 24 }]} onPress={() => router.back()}>
        <Text style={estilos.textoBoton}>Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#000" },
  centro: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  mensaje: { fontSize: 18, textAlign: "center", marginBottom: 24 },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
  textoBoton: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  volver: { textAlign: "center", marginTop: 24, color: "#d35400", fontSize: 16 },
  arriba: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  titulo: { color: "#fff", fontSize: 20, fontWeight: "bold", backgroundColor: "rgba(0,0,0,0.6)", paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 },
  marco: { position: "absolute", top: "30%", alignSelf: "center", width: 240, height: 240, borderWidth: 3, borderColor: "#fff", borderRadius: 12 },
  botonVolver: { position: "absolute", left: 24, right: 24, backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
});
