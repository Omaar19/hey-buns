import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../src/context/AuthContext";

// Pantalla del mesero, en la siguiente etapa aquí van a salir los pedidos listos
export default function Mesero() {
  const { usuario, sucursalActual, logout } = useAuth();

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Mesero</Text>
      <Text style={estilos.texto}>Hola, {usuario?.nombre}</Text>
      <Text style={estilos.texto}>Sucursal: {sucursalActual?.nombre}</Text>
      <Text style={estilos.aviso}>Aquí van a aparecer los pedidos listos para entregar o enviar</Text>

      <TouchableOpacity style={estilos.boton} onPress={logout}>
        <Text style={estilos.textoBoton}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  titulo: { fontSize: 32, fontWeight: "bold", textAlign: "center", marginBottom: 16 },
  texto: { fontSize: 18, textAlign: "center", marginBottom: 4 },
  aviso: { fontSize: 15, textAlign: "center", color: "#666", marginVertical: 24 },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
