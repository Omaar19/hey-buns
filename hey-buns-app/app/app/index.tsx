import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";

export default function Bienvenida() {
  const router = useRouter();

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Hey Buns</Text>

      <TouchableOpacity style={estilos.boton} onPress={() => router.push("/pedir")}>
        <Text style={estilos.textoBoton}>Pedir</Text>
      </TouchableOpacity>

      <TouchableOpacity style={estilos.botonSecundario} onPress={() => router.push("/login")}>
        <Text style={estilos.textoSecundario}>Iniciar sesión (personal)</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  titulo: { fontSize: 36, fontWeight: "bold", textAlign: "center", marginBottom: 48 },
  boton: { backgroundColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center", marginBottom: 16 },
  textoBoton: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  botonSecundario: { borderWidth: 1, borderColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center" },
  textoSecundario: { color: "#d35400", fontSize: 16, fontWeight: "bold" },
});
