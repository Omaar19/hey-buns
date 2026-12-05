import { ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Encabezado from "../src/components/Encabezado";
import RetroBoton from "../src/components/RetroBoton";
import Texto from "../src/components/Texto";
import { useAuth } from "../src/context/AuthContext";
import { colores } from "../src/theme/tema";

// Inicio del admin: desde aquí entra a los pedidos, el menú y los empleados
export default function AdminInicio() {
  const { usuario, sucursalActual, elegirSucursal, logout } = useAuth();
  const router = useRouter();

  const cambiarSucursal = () => {
    elegirSucursal(null);
    router.replace("/admin-sucursal");
  };

  const Opcion = ({ icono, titulo, detalle, ir, variante }: { icono: any; titulo: string; detalle: string; ir: string; variante: "cielo" | "hielo" | "ambar" }) => (
    <RetroBoton variante={variante} tam="grande" onPress={() => router.push(ir as any)} style={{ marginBottom: 14 }}>
      <View style={estilos.fila}>
        <MaterialCommunityIcons name={icono} size={32} color={colores.marino} />
        <View style={{ flex: 1 }}>
          <Texto v="boton" style={{ fontSize: 19 }}>{titulo}</Texto>
          <Texto v="suave">{detalle}</Texto>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={24} color={colores.marino} />
      </View>
    </RetroBoton>
  );

  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Administrador" subtitulo={`${usuario?.nombre} · ${sucursalActual?.nombre}`} derecha={<RetroBoton titulo="Cerrar sesión" tam="chico" variante="papel" onPress={logout} />} />

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Opcion icono="receipt-text-outline" titulo="Pedidos" detalle="Ver los pedidos de la sucursal" ir="/admin-pedidos" variante="cielo" />
        <Opcion icono="hamburger" titulo="Menú (productos)" detalle="Agregar, editar y quitar productos" ir="/admin-menu" variante="hielo" />
        <Opcion icono="account-group-outline" titulo="Empleados" detalle="Cocineros, meseros y admins" ir="/admin-empleados" variante="ambar" />

        <RetroBoton titulo="Cambiar de sucursal" variante="papel" onPress={cambiarSucursal} style={{ marginTop: 8 }} icono={<MaterialCommunityIcons name="swap-horizontal" size={20} color={colores.marino} />} />
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  fila: { flexDirection: "row", alignItems: "center", gap: 14 },
});
