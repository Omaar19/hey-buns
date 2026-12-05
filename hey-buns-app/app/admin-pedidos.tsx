import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import Chips from "../src/components/Chips";
import Encabezado from "../src/components/Encabezado";
import PedidoCard from "../src/components/PedidoCard";
import PopIn from "../src/components/PopIn";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { useAuth } from "../src/context/AuthContext";
import { usePedidos } from "../src/hooks/usePedidos";
import { pedidosService } from "../src/services/pedidosService";
import { colores } from "../src/theme/tema";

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
    <View style={{ flex: 1, backgroundColor: colores.crema }}>
      <Encabezado
        titulo="Pedidos"
        subtitulo={`${sucursalActual.nombre} · ${pedidos.length} pedidos`}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <View style={{ backgroundColor: colores.papel, borderBottomWidth: 2, borderBottomColor: colores.marino }}>
        <Chips opciones={FILTROS} seleccionado={estado} onChange={setEstado} />
      </View>

      {error ? <Texto style={{ textAlign: "center", color: colores.cereza, margin: 12 }}>{error}</Texto> : null}

      <FlatList
        data={lista}
        keyExtractor={(p) => p.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <PopIn style={{ marginBottom: 14 }}>
            <PedidoCard pedido={item} modo="admin" />
          </PopIn>
        )}
        ListEmptyComponent={
          cargando ? null : (
            <RetroTarjeta interior={{ padding: 24, alignItems: "center" }}>
              <Texto v="retro">No hay pedidos con ese filtro</Texto>
            </RetroTarjeta>
          )
        }
      />
    </View>
  );
}
