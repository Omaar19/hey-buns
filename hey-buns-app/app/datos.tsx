import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, useRouter } from "expo-router";
import { useCarrito } from "../src/context/CarritoContext";
import { pedidosService } from "../src/services/pedidosService";
import { codigoPedido } from "../src/utils/codigoPedido";
import { obtenerMensajeError } from "../src/utils/errores";
import { dinero } from "../src/utils/formato";

// Datos del cliente y confirmar el pedido: a domicilio pide nombre, teléfono y dirección, en el local solo el nombre
export default function Datos() {
  const router = useRouter();
  const { sucursal, mesaNumero, items, total, vaciar } = useCarrito();
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (!sucursal) return <Redirect href="/pedir" />;

  const esLocal = mesaNumero !== null;

  const hacerPedido = async () => {
    if (nombre.trim().length === 0) {
      Alert.alert("Datos incompletos", "Escribe tu nombre");
      return;
    }
    if (!esLocal) {
      if (telefono.replace(/\D/g, "").length < 10) {
        Alert.alert("Datos incompletos", "Escribe un teléfono de 10 números");
        return;
      }
      if (direccion.trim().length < 5) {
        Alert.alert("Datos incompletos", "Escribe tu dirección completa");
        return;
      }
    }

    try {
      setEnviando(true);
      const pedido = await pedidosService.crear({
        tipo: esLocal ? "Local" : "Domicilio",
        sucursalId: sucursal.id,
        mesaNumero: esLocal ? mesaNumero : undefined,
        nombreCliente: nombre.trim(),
        telefono: esLocal ? undefined : telefono.trim(),
        direccion: esLocal ? undefined : direccion.trim(),
        notas: notas.trim() || undefined,
        detalles: items.map((i) => ({ productoId: i.producto.id, cantidad: i.cantidad })),
      });

      // Se guarda el código para poder ver y cancelar el pedido
      await codigoPedido.guardar(pedido.codigoSeguimiento!);
      router.replace("/seguimiento");
      vaciar();
    } catch (e) {
      Alert.alert("No se pudo hacer el pedido", obtenerMensajeError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={estilos.contenedor}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>Tus datos</Text>
        <Text style={estilos.subtitulo}>
          {esLocal ? `Pedido en la mesa ${mesaNumero} de ${sucursal.nombre}` : `Pedido a domicilio desde ${sucursal.nombre}`}
        </Text>

        <TextInput style={estilos.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
        {!esLocal ? (
          <>
            <TextInput
              style={estilos.input}
              placeholder="Teléfono"
              keyboardType="phone-pad"
              value={telefono}
              onChangeText={setTelefono}
            />
            <TextInput style={estilos.input} placeholder="Dirección" value={direccion} onChangeText={setDireccion} />
          </>
        ) : null}
        <TextInput style={estilos.input} placeholder="Notas (opcional)" value={notas} onChangeText={setNotas} />

        <Text style={estilos.total}>Total: {dinero(total)}</Text>

        <TouchableOpacity
          style={[estilos.boton, (enviando || items.length === 0) && estilos.botonDeshabilitado]}
          onPress={hacerPedido}
          disabled={enviando || items.length === 0}
        >
          {enviando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Hacer pedido</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>Volver al carrito</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  contenido: { padding: 24 },
  titulo: { fontSize: 28, fontWeight: "bold", marginBottom: 4 },
  subtitulo: { fontSize: 15, color: "#666", marginBottom: 24 },
  input: { borderWidth: 1, borderColor: "#999", borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 16 },
  total: { fontSize: 22, fontWeight: "bold", textAlign: "right", marginBottom: 16 },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
  botonDeshabilitado: { opacity: 0.4 },
  textoBoton: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  volver: { textAlign: "center", marginTop: 24, color: "#d35400", fontSize: 16 },
});
