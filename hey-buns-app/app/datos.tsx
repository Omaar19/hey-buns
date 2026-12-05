import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import CampoTexto from "../src/components/CampoTexto";
import Encabezado from "../src/components/Encabezado";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { useCarrito } from "../src/context/CarritoContext";
import { pedidosService } from "../src/services/pedidosService";
import { colores } from "../src/theme/tema";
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

    // Las notas de cada producto y las generales se juntan en las notas del pedido
    const notasProductos = items.filter((i) => i.nota.trim()).map((i) => `${i.producto.nombre}: ${i.nota.trim()}`);
    const notasFinal = [...notasProductos, notas.trim()].filter(Boolean).join(", ").slice(0, 200);

    try {
      setEnviando(true);
      const pedido = await pedidosService.crear({
        tipo: esLocal ? "Local" : "Domicilio",
        sucursalId: sucursal.id,
        mesaNumero: esLocal ? mesaNumero : undefined,
        nombreCliente: nombre.trim(),
        telefono: esLocal ? undefined : telefono.trim(),
        direccion: esLocal ? undefined : direccion.trim(),
        notas: notasFinal || undefined,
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
    <View style={estilos.pantalla}>
      <Encabezado
        titulo="Tus datos"
        subtitulo={esLocal ? `Mesa ${mesaNumero} · ${sucursal.nombre}` : `A domicilio · ${sucursal.nombre}`}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <RetroTarjeta style={{ marginBottom: 16 }}>
          <Texto v="retro" style={{ marginBottom: 12 }}>Datos de tu pedido</Texto>
          <CampoTexto etiqueta="Nombre del cliente" value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />
          {!esLocal ? (
            <>
              <CampoTexto etiqueta="Teléfono" value={telefono} onChangeText={setTelefono} placeholder="Teléfono de contacto" keyboardType="phone-pad" />
              <CampoTexto etiqueta="Dirección de entrega" value={direccion} onChangeText={setDireccion} placeholder="Calle y número" />
            </>
          ) : null}
          <CampoTexto etiqueta="Notas (opcional)" value={notas} onChangeText={setNotas} placeholder="Algo más que debamos saber" />
        </RetroTarjeta>

        <RetroTarjeta>
          <View style={estilos.totalFila}>
            <Texto v="etiqueta" style={{ opacity: 0.8 }}>Total a pagar</Texto>
            <Texto v="titulo" style={{ fontSize: 26 }}>{dinero(total)}</Texto>
          </View>
          <RetroBoton titulo="Hacer pedido" tam="grande" cargando={enviando} deshabilitado={items.length === 0} onPress={hacerPedido} />
        </RetroTarjeta>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  totalFila: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
});
