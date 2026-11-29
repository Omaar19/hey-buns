import { useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../src/context/AuthContext";
import { usePedidos } from "../src/hooks/usePedidos";
import { pedidosService } from "../src/services/pedidosService";
import { obtenerMensajeError } from "../src/utils/errores";
import PedidoCard from "../src/components/PedidoCard";

// Pantalla del cocinero: solo ve los pedidos pendientes de su sucursal (la API ya los filtra)
export default function Cocina() {
  const { sucursalActual, logout } = useAuth();
  const { pedidos, cargando, error, recargar } = usePedidos(() => pedidosService.listar());
  const [procesando, setProcesando] = useState<number | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const marcarTerminado = async (id: number) => {
    try {
      setProcesando(id);
      await pedidosService.marcarListo(id);
    } catch (e) {
      Alert.alert("No se pudo actualizar el pedido", obtenerMensajeError(e));
    } finally {
      setProcesando(null);
      await recargar();
    }
  };

  const jalarParaRecargar = async () => {
    setRefrescando(true);
    await recargar();
    setRefrescando(false);
  };

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>Cocina</Text>
          <Text style={estilos.subtitulo}>
            {sucursalActual?.nombre} · {pedidos.length} pendientes
          </Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={estilos.salir}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <FlatList
        data={pedidos}
        keyExtractor={(p) => p.id.toString()}
        refreshing={refrescando}
        onRefresh={jalarParaRecargar}
        renderItem={({ item }) => (
          <PedidoCard
            pedido={item}
            modo="cocina"
            procesando={procesando === item.id}
            onAccion={() => marcarTerminado(item.id)}
          />
        )}
        ListEmptyComponent={
          cargando ? null : <Text style={estilos.vacio}>No hay pedidos pendientes</Text>
        }
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  encabezado: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 15, color: "#666" },
  salir: { color: "#d35400", fontSize: 15, fontWeight: "bold" },
  error: { textAlign: "center", color: "#b00020", marginHorizontal: 16, marginBottom: 8 },
  vacio: { textAlign: "center", marginTop: 48, fontSize: 16, color: "#666" },
});
