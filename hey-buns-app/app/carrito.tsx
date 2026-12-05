import { ScrollView, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import BarraCliente from "../src/components/BarraCliente";
import BotonIcono from "../src/components/BotonIcono";
import CampoTexto from "../src/components/CampoTexto";
import Encabezado from "../src/components/Encabezado";
import ProductoImagen from "../src/components/ProductoImagen";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { useCarrito } from "../src/context/CarritoContext";
import { colores } from "../src/theme/tema";
import { dinero } from "../src/utils/formato";

// Revisar el pedido, cambiar cantidades, agregar notas y ver el total
export default function Carrito() {
  const router = useRouter();
  const { items, total, cambiarCantidad, cambiarNota } = useCarrito();

  return (
    <View style={estilos.pantalla}>
      <Encabezado
        titulo="Tu Carrito"
        subtitulo="Revisa cantidades y notas"
        izquierda={
          <BotonIcono onPress={() => router.replace("/menu")}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
        derecha={<RetroBoton titulo="Inicio" tam="chico" variante="papel" onPress={() => router.replace("/")} />}
      />

      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        {items.length === 0 ? (
          <RetroTarjeta interior={{ padding: 24, alignItems: "center" }}>
            <MaterialCommunityIcons name="cart-off" size={40} color={colores.marino} />
            <Texto v="retro" style={{ marginTop: 8 }}>Tu carrito está vacío</Texto>
            <Texto v="suave" style={{ textAlign: "center", marginVertical: 8 }}>Agrega una hamburguesa, papas o refresco del menú.</Texto>
            <RetroBoton titulo="Ir al menú" tam="chico" onPress={() => router.replace("/menu")} />
          </RetroTarjeta>
        ) : (
          <>
            {items.map((item) => (
              <RetroTarjeta key={item.uid} style={{ marginBottom: 14 }}>
                <View style={estilos.fila}>
                  <ProductoImagen nombre={item.producto.nombre} categoria={item.producto.categoria} imagenUrl={item.producto.imagenUrl} tam={56} />
                  <View style={{ flex: 1 }}>
                    <Texto v="retro" style={{ fontSize: 16 }}>{item.producto.nombre}</Texto>
                    <Texto v="etiqueta">{dinero(item.producto.precio * item.cantidad)}</Texto>
                  </View>
                  <View style={estilos.cantidad}>
                    <RetroBoton titulo="-" tam="chico" variante="crema" onPress={() => cambiarCantidad(item.uid, item.cantidad - 1)} />
                    <Texto v="retro" style={{ width: 24, textAlign: "center", fontSize: 16 }}>{item.cantidad}</Texto>
                    <RetroBoton titulo="+" tam="chico" onPress={() => cambiarCantidad(item.uid, item.cantidad + 1)} />
                  </View>
                </View>
                <View style={{ marginTop: 10 }}>
                  <CampoTexto
                    placeholder="Nota (ej. Sin cebolla)"
                    value={item.nota}
                    onChangeText={(t) => cambiarNota(item.uid, t)}
                    style={{ paddingVertical: 8, fontSize: 12 }}
                  />
                </View>
              </RetroTarjeta>
            ))}

            <RetroTarjeta>
              <View style={[estilos.fila, { justifyContent: "space-between", marginBottom: 12 }]}>
                <Texto v="etiqueta" style={{ opacity: 0.8 }}>Total a pagar</Texto>
                <Texto v="titulo" style={{ fontSize: 26 }}>{dinero(total)}</Texto>
              </View>
              <RetroBoton titulo="Continuar" tam="grande" onPress={() => router.push("/datos")} />
            </RetroTarjeta>
          </>
        )}
      </ScrollView>

      <BarraCliente activa="carrito" />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  fila: { flexDirection: "row", alignItems: "center", gap: 10 },
  cantidad: { flexDirection: "row", alignItems: "center", gap: 4 },
});
