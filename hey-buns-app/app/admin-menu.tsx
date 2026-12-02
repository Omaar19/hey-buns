import { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { productosService } from "../src/services/productosService";
import { obtenerMensajeError } from "../src/utils/errores";
import { dinero } from "../src/utils/formato";
import { Producto } from "../src/types";

// Menú del admin: lista de productos con editar y eliminar
export default function AdminMenu() {
  const router = useRouter();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setProductos(await productosService.listar());
      setError("");
    } catch (e) {
      setError(obtenerMensajeError(e));
    }
  }, []);

  // Se recarga cada vez que se vuelve a esta pantalla (por ejemplo después de guardar un producto)
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const confirmarEliminar = (p: Producto) => {
    Alert.alert("Eliminar producto", `¿Seguro que quieres eliminar ${p.nombre}?`, [
      { text: "No" },
      {
        text: "Sí, eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await productosService.eliminar(p.id);
            await cargar();
          } catch (e) {
            Alert.alert(
              "No se pudo eliminar",
              `${obtenerMensajeError(e)}\n\nSi el producto ya tiene pedidos, mejor márcalo como no disponible.`
            );
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>Menú</Text>
          <Text style={estilos.subtitulo}>{productos.length} productos</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>Volver</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={estilos.botonAgregar} onPress={() => router.push("/admin-producto")}>
        <Text style={estilos.textoBoton}>Agregar producto</Text>
      </TouchableOpacity>

      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <FlatList
        data={productos}
        keyExtractor={(p) => p.id.toString()}
        renderItem={({ item }) => (
          <View style={estilos.tarjeta}>
            <View style={estilos.info}>
              <Text style={estilos.nombre}>{item.nombre}</Text>
              <Text style={estilos.detalle}>
                {item.categoria} · {dinero(item.precio)}
              </Text>
              {!item.disponible ? <Text style={estilos.noDisponible}>No disponible</Text> : null}
            </View>
            <View style={estilos.acciones}>
              <TouchableOpacity
                style={estilos.botonEditar}
                onPress={() => router.push({ pathname: "/admin-producto", params: { id: String(item.id) } })}
              >
                <Text style={estilos.textoEditar}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={estilos.botonEliminar} onPress={() => confirmarEliminar(item)}>
                <Text style={estilos.textoEliminar}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={estilos.vacio}>No hay productos</Text>}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  encabezado: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 15, color: "#666" },
  volver: { color: "#d35400", fontSize: 15, fontWeight: "bold" },
  botonAgregar: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center", marginHorizontal: 16, marginBottom: 12 },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  error: { textAlign: "center", color: "#b00020", margin: 16 },
  vacio: { textAlign: "center", marginTop: 48, fontSize: 16, color: "#666" },
  tarjeta: { flexDirection: "row", borderWidth: 1, borderColor: "#999", borderRadius: 6, padding: 12, marginHorizontal: 16, marginBottom: 10 },
  info: { flex: 1 },
  nombre: { fontSize: 18, fontWeight: "bold" },
  detalle: { fontSize: 14, color: "#666", marginTop: 2 },
  noDisponible: { color: "#b00020", fontWeight: "bold", marginTop: 4 },
  acciones: { justifyContent: "center" },
  botonEditar: { borderWidth: 1, borderColor: "#d35400", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, marginBottom: 6, alignItems: "center" },
  textoEditar: { color: "#d35400", fontWeight: "bold" },
  botonEliminar: { borderWidth: 1, borderColor: "#b00020", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, alignItems: "center" },
  textoEliminar: { color: "#b00020", fontWeight: "bold" },
});
