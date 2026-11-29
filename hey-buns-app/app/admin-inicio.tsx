import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../src/context/AuthContext";

// Inicio del admin, en las siguientes etapas aquí van los pedidos, el menú y los empleados
export default function AdminInicio() {
  const { usuario, sucursalActual, elegirSucursal, logout } = useAuth();
  const router = useRouter();

  const cambiarSucursal = () => {
    elegirSucursal(null);
    router.replace("/admin-sucursal");
  };

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Administrador</Text>
      <Text style={estilos.texto}>Hola, {usuario?.nombre}</Text>
      <Text style={estilos.texto}>Sucursal: {sucursalActual?.nombre}</Text>
      <Text style={estilos.aviso}>Aquí van a estar los pedidos, el menú y los empleados</Text>

      <TouchableOpacity style={estilos.botonSecundario} onPress={cambiarSucursal}>
        <Text style={estilos.textoSecundario}>Cambiar de sucursal</Text>
      </TouchableOpacity>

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
  botonSecundario: { borderWidth: 1, borderColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center", marginBottom: 12 },
  textoSecundario: { color: "#d35400", fontSize: 16, fontWeight: "bold" },
});
