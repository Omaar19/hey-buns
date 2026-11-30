import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { pedidosService } from "../src/services/pedidosService";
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

const ESTADOS_FINALES = ["Enviado", "Entregado", "Cancelado"];

// Paso 5: ver cómo va el pedido (se actualiza solo) y cancelarlo si sigue pendiente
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
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (codigo === null) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.mensaje}>No tienes ningún pedido activo</Text>
        <TouchableOpacity onPress={() => router.replace("/")}>
          <Text style={estilos.enlace}>Volver al inicio</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!pedido) {
    return (
      <View style={estilos.centro}>
        {error ? (
          <>
            <Text style={estilos.mensaje}>{error}</Text>
            <TouchableOpacity onPress={olvidarPedido}>
              <Text style={estilos.enlace}>Olvidar este pedido y volver al inicio</Text>
            </TouchableOpacity>
          </>
        ) : (
          <ActivityIndicator size="large" />
        )}
      </View>
    );
  }

  const esFinal = ESTADOS_FINALES.includes(pedido.estado);
  const mensajes = pedido.tipo === "Local" ? MENSAJES_LOCAL : MENSAJES_DOMICILIO;

  return (
    <SafeAreaView style={estilos.contenedor}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Text style={estilos.numero}>Pedido #{pedido.id}</Text>
        <Text style={estilos.estado}>{mensajes[pedido.estado] ?? pedido.estado}</Text>

        <View style={estilos.caja}>
          <Text style={estilos.dato}>Sucursal: {pedido.sucursal}</Text>
          <Text style={estilos.dato}>A nombre de: {pedido.nombreCliente}</Text>
          {pedido.mesaNumero !== null ? <Text style={estilos.dato}>Mesa: {pedido.mesaNumero}</Text> : null}
          {pedido.direccion ? <Text style={estilos.dato}>Dirección: {pedido.direccion}</Text> : null}
        </View>

        {pedido.detalles.map((d, i) => (
          <View key={i} style={estilos.fila}>
            <Text style={estilos.producto}>
              {d.cantidad} x {d.producto}
            </Text>
            <Text style={estilos.producto}>{dinero(d.subtotal)}</Text>
          </View>
        ))}
        <Text style={estilos.total}>Total: {dinero(pedido.total)}</Text>

        {pedido.estado === "Pendiente" ? (
          <TouchableOpacity style={estilos.botonCancelar} onPress={confirmarCancelar} disabled={cancelando}>
            {cancelando ? <ActivityIndicator color="#b00020" /> : <Text style={estilos.textoCancelar}>Cancelar pedido</Text>}
          </TouchableOpacity>
        ) : null}

        {esFinal ? (
          <TouchableOpacity style={estilos.boton} onPress={olvidarPedido}>
            <Text style={estilos.textoBoton}>Hacer otro pedido</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => router.replace("/")}>
            <Text style={estilos.enlace}>Volver al inicio</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  contenido: { padding: 24 },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#fff" },
  mensaje: { fontSize: 17, textAlign: "center", marginBottom: 16 },
  numero: { fontSize: 16, color: "#666", textAlign: "center" },
  estado: { fontSize: 26, fontWeight: "bold", textAlign: "center", marginVertical: 16 },
  caja: { backgroundColor: "#f3f3f3", borderRadius: 6, padding: 12, marginBottom: 16 },
  dato: { fontSize: 15, marginBottom: 2 },
  fila: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  producto: { fontSize: 16 },
  total: { fontSize: 20, fontWeight: "bold", textAlign: "right", marginVertical: 16 },
  botonCancelar: { borderWidth: 1, borderColor: "#b00020", padding: 14, borderRadius: 6, alignItems: "center", marginBottom: 12 },
  textoCancelar: { color: "#b00020", fontSize: 16, fontWeight: "bold" },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
  textoBoton: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  enlace: { textAlign: "center", color: "#d35400", fontSize: 16, marginTop: 8 },
});
