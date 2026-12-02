import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, useRouter } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { usePedidos } from "../src/hooks/usePedidos";
import { pedidosService } from "../src/services/pedidosService";
import PedidoCard from "../src/components/PedidoCard";
import Chips from "../src/components/Chips";

const FILTROS = [
  { valor: "", etiqueta: "Todos" },
  { valor: "Pendiente", etiqueta: "Pendientes" },
  { valor: "Listo", etiqueta: "Listos" },
  { valor: "Entregado", etiqueta: "Entregados" },
  { valor: "Enviado", etiqueta: "Enviados" },
  { valor: "Cancelado", etiqueta: "Cancelados" },
];

// El admin ve los pedidos de la sucursal que eligió, con filtro por estado (se actualiza solo)
export default function AdminPedidos() {
  const router = useRouter();
  const { sucursalActual } = useAuth();
  const [estado, setEstado] = useState("");

  const { pedidos, cargando, error, recargar } = usePedidos(() =>
    sucursalActual ? pedidosService.listar(sucursalActual.id, estado || undefined) : Promise.resolve([])
  );

  // Al cambiar el filtro se vuelve a pedir la lista de inmediato
  useEffect(() => {
    recargar();
  }, [estado]);

  if (!sucursalActual) return <Redirect href="/admin-sucursal" />;

  // Los más nuevos primero
  const lista = [...pedidos].reverse();

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>Pedidos</Text>
          <Text style={estilos.subtitulo}>
            {sucursalActual.nombre} · {pedidos.length} pedidos
          </Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>Volver</Text>
        </TouchableOpacity>
      </View>

      <Chips opciones={FILTROS} seleccionado={estado} onChange={setEstado} />

      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <FlatList
        data={lista}
        keyExtractor={(p) => p.id.toString()}
        renderItem={({ item }) => <PedidoCard pedido={item} modo="admin" />}
        ListEmptyComponent={cargando ? null : <Text style={estilos.vacio}>No hay pedidos con ese filtro</Text>}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  encabezado: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, paddingBottom: 0 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 15, color: "#666" },
  volver: { color: "#d35400", fontSize: 15, fontWeight: "bold" },
  error: { textAlign: "center", color: "#b00020", margin: 16 },
  vacio: { textAlign: "center", marginTop: 48, fontSize: 16, color: "#666" },
});
