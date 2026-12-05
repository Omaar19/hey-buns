import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Encabezado from "../src/components/Encabezado";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { pedidosService } from "../src/services/pedidosService";
import { colores } from "../src/theme/tema";
import { codigoPedido } from "../src/utils/codigoPedido";
import { obtenerMensajeError } from "../src/utils/errores";
import { dinero } from "../src/utils/formato";
import { Pedido } from "../src/types";

const MENSAJES_DOMICILIO: Record<string, string> = {
  Pendiente: "Tu pedido llegó a la cocina",
  Listo: "Tu pedido está listo, pronto lo enviamos",
  Enviado: "Tu pedido va en camino",
  Entregado: "Tu pedido fue entregado",
  Cancelado: "Pedido cancelado",
};

const MENSAJES_LOCAL: Record<string, string> = {
  Pendiente: "Tu pedido llegará pronto",
  Listo: "Tu pedido está listo, el mesero lo lleva a tu mesa",
  Enviado: "Tu pedido fue entregado",
  Entregado: "Tu pedido fue entregado, buen provecho",
  Cancelado: "Pedido cancelado",
};

const ICONOS: Record<string, any> = {
  Pendiente: "chef-hat",
  Listo: "bell-ring-outline",
  Enviado: "moped",
  Entregado: "check-circle-outline",
  Cancelado: "close-circle-outline",
};

const ESTADOS_FINALES = ["Enviado", "Entregado", "Cancelado"];

// Ver cómo va el pedido (se actualiza solo) y cancelarlo si sigue pendiente
export default function Seguimiento() {
  const router = useRouter();
  const [codigo, setCodigo] = useState<string | null | undefined>(undefined); // undefined = todavía leyendo
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [error, setError] = useState("");
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    codigoPedido.obtener().then(setCodigo);
  }, []);

  const cargar = useCallback(async () => {
    if (!codigo) return;
    try {
      setPedido(await pedidosService.seguimiento(codigo));
      setError("");
    } catch (e) {
      setError(obtenerMensajeError(e));
    }
  }, [codigo]);

  useEffect(() => {
    if (!codigo) return;
    cargar();
    const temporizador = setInterval(cargar, 5000);
    return () => clearInterval(temporizador);
  }, [codigo, cargar]);

  const confirmarCancelar = () => {
    Alert.alert("Cancelar pedido", "¿Seguro que quieres cancelar tu pedido?", [
      { text: "No" },
      {
        text: "Sí, cancelar",
        style: "destructive",
        onPress: async () => {
          try {
            setCancelando(true);
            setPedido(await pedidosService.cancelar(codigo!));
          } catch (e) {
            Alert.alert("No se pudo cancelar", obtenerMensajeError(e));
            await cargar();
          } finally {
            setCancelando(false);
          }
        },
      },
    ]);
  };

  const olvidarPedido = async () => {
    await codigoPedido.borrar();
    router.replace("/");
  };

  if (codigo === undefined) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" color={colores.marino} />
      </View>
    );
  }

  if (codigo === null) {
    return (
      <View style={estilos.centro}>
        <RetroTarjeta style={{ alignSelf: "stretch" }} interior={{ padding: 20, alignItems: "center" }}>
          <Texto v="retro" style={{ textAlign: "center", marginBottom: 12 }}>No tienes ningún pedido activo</Texto>
          <RetroBoton titulo="Volver al inicio" onPress={() => router.replace("/")} />
        </RetroTarjeta>
      </View>
    );
  }

  if (!pedido) {
    return (
      <View style={estilos.centro}>
        {error ? (
          <RetroTarjeta style={{ alignSelf: "stretch" }} interior={{ padding: 20, alignItems: "center" }}>
            <Texto style={{ textAlign: "center", marginBottom: 12 }}>{error}</Texto>
            <RetroBoton titulo="Olvidar este pedido" variante="papel" tam="chico" onPress={olvidarPedido} />
          </RetroTarjeta>
        ) : (
          <ActivityIndicator size="large" color={colores.marino} />
        )}
      </View>
    );
  }

  const esFinal = ESTADOS_FINALES.includes(pedido.estado);
  const mensajes = pedido.tipo === "Local" ? MENSAJES_LOCAL : MENSAJES_DOMICILIO;
  const cancelado = pedido.estado === "Cancelado";

  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo={`Pedido #${pedido.id}`} subtitulo={`${pedido.sucursal} · ${pedido.tipo === "Local" ? `Mesa ${pedido.mesaNumero}` : "A domicilio"}`} />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <RetroTarjeta fondo={cancelado ? "#FFD9DC" : colores.hielo} d={6} style={{ marginBottom: 16 }} interior={{ borderWidth: 3, padding: 20, alignItems: "center" }}>
          <MaterialCommunityIcons name={ICONOS[pedido.estado] ?? "check-circle-outline"} size={48} color={cancelado ? colores.cereza : colores.azulMedio} />
          <Texto v="titulo" style={{ textAlign: "center", marginTop: 8 }}>{mensajes[pedido.estado] ?? pedido.estado}</Texto>
        </RetroTarjeta>

        <RetroTarjeta style={{ marginBottom: 16 }}>
          <Texto v="etiqueta" style={{ marginBottom: 6 }}>A nombre de: {pedido.nombreCliente}</Texto>
          {pedido.direccion ? <Texto v="suave" style={{ marginBottom: 6 }}>Dirección: {pedido.direccion}</Texto> : null}
          {pedido.detalles.map((d, i) => (
            <View key={i} style={estilos.producto}>
              <Texto>{d.cantidad} x {d.producto}</Texto>
              <Texto v="etiqueta">{dinero(d.subtotal)}</Texto>
            </View>
          ))}
          {pedido.notas ? <Texto v="suave" style={{ marginTop: 8, fontStyle: "italic" }}>Notas: {pedido.notas}</Texto> : null}
          <Texto v="titulo" style={{ textAlign: "right", marginTop: 10 }}>Total: {dinero(pedido.total)}</Texto>
        </RetroTarjeta>

        {pedido.estado === "Pendiente" ? (
          <RetroBoton titulo="Cancelar pedido" variante="peligro" cargando={cancelando} onPress={confirmarCancelar} style={{ marginBottom: 14 }} />
        ) : null}

        {esFinal ? (
          <RetroBoton titulo="Hacer otro pedido" tam="grande" onPress={olvidarPedido} />
        ) : (
          <RetroBoton titulo="Volver al inicio" variante="papel" onPress={() => router.replace("/")} />
        )}
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  centro: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colores.crema },
  producto: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
});
