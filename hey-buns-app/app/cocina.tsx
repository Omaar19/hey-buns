import { useState } from "react";
import { Alert, FlatList } from "react-native";
import { View } from "react-native";
import { useAuth } from "../src/context/AuthContext";
import { usePedidos } from "../src/hooks/usePedidos";
import { pedidosService } from "../src/services/pedidosService";
import { obtenerMensajeError } from "../src/utils/errores";
import { colores } from "../src/theme/tema";
import Encabezado from "../src/components/Encabezado";
import PedidoCard from "../src/components/PedidoCard";
import PopIn from "../src/components/PopIn";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";

// Pantalla del cocina: solo ve los pedidos de su sucursal que le tocan (la API ya los filtra)
export default function Cocina() {
  const { sucursalActual, logout } = useAuth();
  const { pedidos, cargando, error, recargar } = usePedidos(() => pedidosService.listar());
  const [procesando, setProcesando] = useState<number | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cambiarEstado = async (id: number) => {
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
    <View style={{ flex: 1, backgroundColor: colores.crema }}>
      <Encabezado
        titulo="Cocina"
        subtitulo={`${sucursalActual?.nombre} · ${pedidos.length} pendientes`}
        derecha={<RetroBoton titulo="Cerrar sesión" tam="chico" variante="papel" onPress={logout} />}
      />

      {error ? <Texto style={{ textAlign: "center", color: colores.cereza, margin: 12 }}>{error}</Texto> : null}

      <FlatList
        data={pedidos}
        keyExtractor={(p) => p.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        refreshing={refrescando}
        onRefresh={jalarParaRecargar}
        renderItem={({ item }) => (
          <PopIn style={{ marginBottom: 14 }}>
            <PedidoCard pedido={item} modo="cocina" procesando={procesando === item.id} onAccion={() => cambiarEstado(item.id)} />
          </PopIn>
        )}
        ListEmptyComponent={
          cargando ? null : (
            <RetroTarjeta interior={{ padding: 24, alignItems: "center" }}>
              <Texto v="retro">Sin pedidos pendientes</Texto>
              <Texto v="suave" style={{ textAlign: "center", marginTop: 4 }}>Cuando llegue un pedido nuevo aparecerá aquí</Texto>
            </RetroTarjeta>
          )
        }
      />
    </View>
  );
}
