import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";

export default function Pedir() {
  const router = useRouter();

  // Estas dos opciones se van a construir en las siguientes etapas
  const proximamente = (opcion: string) => Alert.alert(opcion, "Esta opción se va a hacer en una siguiente etapa");

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>¿Cómo quieres pedir?</Text>

      <TouchableOpacity style={estilos.boton} onPress={() => proximamente("Pedir a domicilio")}>
        <Text style={estilos.textoBoton}>Pedir a domicilio</Text>
      </TouchableOpacity>

      <TouchableOpacity style={estilos.boton} onPress={() => proximamente("Comer aquí")}>
        <Text style={estilos.textoBoton}>Comer aquí (escanear QR)</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={estilos.volver}>Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  titulo: { fontSize: 26, fontWeight: "bold", textAlign: "center", marginBottom: 32 },
  boton: { backgroundColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center", marginBottom: 16 },
  textoBoton: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  volver: { textAlign: "center", marginTop: 16, color: "#d35400", fontSize: 16 },
});
