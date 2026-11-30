import { useEffect, useState } from "react";
import { ActivityIndicator, SectionList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Redirect, useRouter } from "expo-router";
import { useCarrito } from "../src/context/CarritoContext";
import { productosService } from "../src/services/productosService";
import { obtenerMensajeError } from "../src/utils/errores";
import { dinero } from "../src/utils/formato";
import { Producto } from "../src/types";

// Paso 2: ver el menú y agregar productos al carrito
export default function Menu() {
  const router = useRouter();
  const { sucursal, mesaNumero, items, agregar, total, cantidadTotal } = useCarrito();
  const insets = useSafeAreaInsets();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setProductos(await productosService.listar());
      } catch (e) {
        setError(obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  // Si no se eligió sucursal, se regresa a elegirla
  if (!sucursal) return <Redirect href="/pedir" />;

  // Agrupa los productos por categoría
  const secciones = Object.values(
    productos
      .filter((p) => p.disponible)
      .reduce<Record<string, { title: string; data: Producto[] }>>((grupos, p) => {
        if (!grupos[p.categoria]) grupos[p.categoria] = { title: p.categoria, data: [] };
        grupos[p.categoria].data.push(p);
        return grupos;
      }, {})
  );

  const cantidadEnCarrito = (id: number) => items.find((i) => i.producto.id === id)?.cantidad ?? 0;

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>Menú</Text>
          <Text style={estilos.subtitulo}>
            {mesaNumero !== null ? `Mesa ${mesaNumero} · ${sucursal.nombre}` : `Pedido desde ${sucursal.nombre}`}
          </Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>{mesaNumero !== null ? "Volver" : "Cambiar sucursal"}</Text>
        </TouchableOpacity>
      </View>

      {cargando ? <ActivityIndicator size="large" /> : null}
      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <SectionList
        sections={secciones}
        keyExtractor={(p) => p.id.toString()}
        renderSectionHeader={({ section }) => <Text style={estilos.categoria}>{section.title}</Text>}
        renderItem={({ item }) => (
          <View style={estilos.tarjeta}>
            <View style={estilos.info}>
              <Text style={estilos.nombre}>{item.nombre}</Text>
              {item.descripcion ? <Text style={estilos.descripcion}>{item.descripcion}</Text> : null}
              <Text style={estilos.precio}>{dinero(item.precio)}</Text>
            </View>
            <View style={estilos.acciones}>
              {cantidadEnCarrito(item.id) > 0 ? (
                <Text style={estilos.enCarrito}>x{cantidadEnCarrito(item.id)}</Text>
              ) : null}
              <TouchableOpacity style={estilos.botonAgregar} onPress={() => agregar(item)}>
                <Text style={estilos.textoAgregar}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {cantidadTotal > 0 ? (
        <TouchableOpacity style={[estilos.barra, { bottom: insets.bottom + 16 }]} onPress={() => router.push("/carrito")}>
          <Text style={estilos.textoBarra}>
            Ver carrito ({cantidadTotal}) · {dinero(total)}
          </Text>
        </TouchableOpacity>
      ) : null}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  encabezado: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 15, color: "#666" },
  volver: { color: "#d35400", fontSize: 15, fontWeight: "bold" },
  error: { textAlign: "center", margin: 16 },
  categoria: { fontSize: 20, fontWeight: "bold", backgroundColor: "#f3f3f3", padding: 8, paddingLeft: 16 },
  tarjeta: { flexDirection: "row", padding: 16, borderBottomWidth: 1, borderBottomColor: "#ddd" },
  info: { flex: 1, paddingRight: 8 },
  nombre: { fontSize: 18, fontWeight: "bold" },
  descripcion: { fontSize: 14, color: "#666", marginTop: 2 },
  precio: { fontSize: 16, fontWeight: "bold", marginTop: 6 },
  acciones: { alignItems: "center", justifyContent: "center" },
  enCarrito: { fontSize: 16, fontWeight: "bold", marginBottom: 6 },
  botonAgregar: { backgroundColor: "#d35400", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 6 },
  textoAgregar: { color: "#fff", fontWeight: "bold" },
  barra: { position: "absolute", left: 16, right: 16, bottom: 24, backgroundColor: "#d35400", padding: 16, borderRadius: 6, alignItems: "center" },
  textoBarra: { color: "#fff", fontSize: 17, fontWeight: "bold" },
});
