import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../src/context/AuthContext";

// Inicio del admin: desde aquí entra a los pedidos, el menú y los empleados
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
      <Text style={estilos.sucursal}>Sucursal: {sucursalActual?.nombre}</Text>

      <TouchableOpacity style={estilos.boton} onPress={() => router.push("/admin-pedidos")}>
        <Text style={estilos.textoBoton}>Pedidos</Text>
      </TouchableOpacity>
      <TouchableOpacity style={estilos.boton} onPress={() => router.push("/admin-menu")}>
        <Text style={estilos.textoBoton}>Menú (productos)</Text>
      </TouchableOpacity>
      <TouchableOpacity style={estilos.boton} onPress={() => router.push("/admin-empleados")}>
        <Text style={estilos.textoBoton}>Empleados</Text>
      </TouchableOpacity>

      <TouchableOpacity style={estilos.botonSecundario} onPress={cambiarSucursal}>
        <Text style={estilos.textoSecundario}>Cambiar de sucursal</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={logout}>
        <Text style={estilos.salir}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  titulo: { fontSize: 32, fontWeight: "bold", textAlign: "center", marginBottom: 12 },
  texto: { fontSize: 18, textAlign: "center" },
  sucursal: { fontSize: 18, textAlign: "center", marginBottom: 32, fontWeight: "bold" },
  boton: { backgroundColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center", marginBottom: 12 },
  textoBoton: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  botonSecundario: { borderWidth: 1, borderColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center", marginTop: 12 },
  textoSecundario: { color: "#d35400", fontSize: 16, fontWeight: "bold" },
  salir: { textAlign: "center", marginTop: 20, color: "#d35400", fontSize: 16 },
});
