import { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import Encabezado from "../src/components/Encabezado";
import PopIn from "../src/components/PopIn";
import ProductoImagen from "../src/components/ProductoImagen";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { productosService } from "../src/services/productosService";
import { colores } from "../src/theme/tema";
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
            Alert.alert("No se pudo eliminar", `${obtenerMensajeError(e)}\n\nSi el producto ya tiene pedidos, mejor márcalo como no disponible.`);
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colores.crema }}>
      <Encabezado
        titulo="Menú"
        subtitulo={`${productos.length} productos`}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <View style={{ padding: 16, paddingBottom: 4 }}>
        <RetroBoton titulo="Agregar producto" icono={<MaterialCommunityIcons name="plus" size={20} color={colores.marino} />} onPress={() => router.push("/admin-producto")} />
      </View>

      {error ? <Texto style={{ textAlign: "center", color: colores.cereza, margin: 12 }}>{error}</Texto> : null}

      <FlatList
        data={productos}
        keyExtractor={(p) => p.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Texto v="suave" style={{ textAlign: "center", marginTop: 30 }}>No hay productos</Texto>}
        renderItem={({ item }) => (
          <PopIn style={{ marginBottom: 14 }}>
            <RetroTarjeta>
              <View style={estilos.fila}>
                <ProductoImagen nombre={item.nombre} categoria={item.categoria} imagenUrl={item.imagenUrl} tam={64} />
                <View style={{ flex: 1 }}>
                  <Texto v="retro" style={{ fontSize: 17 }}>{item.nombre}</Texto>
                  <Texto v="suave">{item.categoria} · {dinero(item.precio)}</Texto>
                  {!item.disponible ? (
                    <View style={estilos.noDisponible}>
                      <Texto v="etiqueta" style={{ color: colores.cereza, fontSize: 10 }}>NO DISPONIBLE</Texto>
                    </View>
                  ) : null}
                </View>
              </View>
              <View style={estilos.acciones}>
                <RetroBoton titulo="Editar" tam="chico" variante="papel" style={{ flex: 1 }} onPress={() => router.push({ pathname: "/admin-producto", params: { id: String(item.id) } })} />
                <RetroBoton titulo="Eliminar" tam="chico" variante="peligro" style={{ flex: 1 }} onPress={() => confirmarEliminar(item)} />
              </View>
            </RetroTarjeta>
          </PopIn>
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  acciones: { flexDirection: "row", gap: 10, marginTop: 12 },
  noDisponible: { alignSelf: "flex-start", marginTop: 4, borderWidth: 1, borderColor: colores.cereza, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 },
});
