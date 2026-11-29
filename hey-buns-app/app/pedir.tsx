import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { codigoPedido } from "../src/utils/codigoPedido";

export default function Pedir() {
  const router = useRouter();
  const [hayPedido, setHayPedido] = useState(false);

  // Si el cliente ya hizo un pedido, puede volver a verlo
  useEffect(() => {
    codigoPedido.obtener().then((codigo) => setHayPedido(!!codigo));
  }, []);

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>¿Cómo quieres pedir?</Text>

      <TouchableOpacity style={estilos.boton} onPress={() => router.push("/domicilio")}>
        <Text style={estilos.textoBoton}>Pedir a domicilio</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={estilos.boton}
        onPress={() => Alert.alert("Comer aquí", "Esta opción se va a hacer en una siguiente etapa")}
      >
        <Text style={estilos.textoBoton}>Comer aquí (escanear QR)</Text>
      </TouchableOpacity>

      {hayPedido ? (
        <TouchableOpacity style={estilos.botonSecundario} onPress={() => router.push("/seguimiento")}>
          <Text style={estilos.textoSecundario}>Ver mi pedido</Text>
        </TouchableOpacity>
      ) : null}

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
  botonSecundario: { borderWidth: 1, borderColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center", marginBottom: 16 },
  textoSecundario: { color: "#d35400", fontSize: 18, fontWeight: "bold" },
  volver: { textAlign: "center", marginTop: 16, color: "#d35400", fontSize: 16 },
});
