import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useCarrito } from "../src/context/CarritoContext";
import { dinero } from "../src/utils/formato";

// Paso 3: revisar el pedido, cambiar cantidades y ver el total
export default function Carrito() {
  const router = useRouter();
  const { items, total, cambiarCantidad } = useCarrito();

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <Text style={estilos.titulo}>Tu pedido</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>Seguir pidiendo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.producto.id.toString()}
        renderItem={({ item }) => (
          <View style={estilos.fila}>
            <View style={estilos.info}>
              <Text style={estilos.nombre}>{item.producto.nombre}</Text>
              <Text style={estilos.precio}>{dinero(item.producto.precio * item.cantidad)}</Text>
            </View>
            <View style={estilos.cantidad}>
              <TouchableOpacity style={estilos.botonCantidad} onPress={() => cambiarCantidad(item.producto.id, item.cantidad - 1)}>
                <Text style={estilos.textoCantidad}>-</Text>
              </TouchableOpacity>
              <Text style={estilos.numero}>{item.cantidad}</Text>
              <TouchableOpacity style={estilos.botonCantidad} onPress={() => cambiarCantidad(item.producto.id, item.cantidad + 1)}>
                <Text style={estilos.textoCantidad}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={estilos.vacio}>Tu carrito está vacío</Text>}
      />

      <View style={estilos.pie}>
        <Text style={estilos.total}>Total: {dinero(total)}</Text>
        <TouchableOpacity
          style={[estilos.boton, items.length === 0 && estilos.botonDeshabilitado]}
          onPress={() => router.push("/datos")}
          disabled={items.length === 0}
        >
          <Text style={estilos.textoBoton}>Continuar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  encabezado: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  volver: { color: "#d35400", fontSize: 15, fontWeight: "bold" },
  fila: { flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#ddd" },
  info: { flex: 1 },
  nombre: { fontSize: 18, fontWeight: "bold" },
  precio: { fontSize: 15, color: "#666", marginTop: 2 },
  cantidad: { flexDirection: "row", alignItems: "center" },
  botonCantidad: { width: 36, height: 36, borderWidth: 1, borderColor: "#d35400", borderRadius: 6, alignItems: "center", justifyContent: "center" },
  textoCantidad: { fontSize: 20, color: "#d35400", fontWeight: "bold" },
  numero: { fontSize: 18, marginHorizontal: 12 },
  vacio: { textAlign: "center", marginTop: 48, fontSize: 16, color: "#666" },
  pie: { padding: 16, borderTopWidth: 1, borderTopColor: "#ddd" },
  total: { fontSize: 22, fontWeight: "bold", textAlign: "right", marginBottom: 12 },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
  botonDeshabilitado: { opacity: 0.4 },
  textoBoton: { color: "#fff", fontSize: 17, fontWeight: "bold" },
});
