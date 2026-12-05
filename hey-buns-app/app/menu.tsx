import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import BarraCliente from "../src/components/BarraCliente";
import BotonIcono from "../src/components/BotonIcono";
import CampoTexto from "../src/components/CampoTexto";
import Chips from "../src/components/Chips";
import Encabezado from "../src/components/Encabezado";
import PopIn from "../src/components/PopIn";
import ProductoImagen from "../src/components/ProductoImagen";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { useToast } from "../src/components/Toast";
import { useCarrito } from "../src/context/CarritoContext";
import { productosService } from "../src/services/productosService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
import { dinero } from "../src/utils/formato";
import { Producto } from "../src/types";

// Menú del cliente: filtros por categoría, nota por producto y botón Agregar
export default function Menu() {
  const router = useRouter();
  const { mostrar } = useToast();
  const { sucursal, mesaNumero, items, agregar, cantidadTotal } = useCarrito();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [notas, setNotas] = useState<Record<number, string>>({});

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

  // Si no se eligió sucursal, se regresa a elegir cómo pedir
  if (!sucursal) return <Redirect href="/pedir" />;

  const disponibles = productos.filter((p) => p.disponible);
  const categorias = Array.from(new Set(disponibles.map((p) => p.categoria)));
  const opciones = [{ valor: "Todos", etiqueta: "Todos" }, ...categorias.map((c) => ({ valor: c, etiqueta: c }))];
  const lista = filtro === "Todos" ? disponibles : disponibles.filter((p) => p.categoria === filtro);

  const enCarrito = (id: number) => items.filter((i) => i.producto.id === id).reduce((suma, i) => suma + i.cantidad, 0);

  const agregarProducto = (p: Producto) => {
    agregar(p, (notas[p.id] ?? "").trim());
    setNotas((n) => ({ ...n, [p.id]: "" }));
    mostrar(`${p.nombre} agregado al carrito`);
  };

  return (
    <View style={estilos.pantalla}>
      <Encabezado
        titulo="Menú Hey Buns"
        subtitulo={mesaNumero !== null ? `Mesa ${mesaNumero} · ${sucursal.nombre}` : `${sucursal.nombre} · A domicilio`}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
        derecha={
          <RetroBoton tam="chico" variante="ambar" onPress={() => router.replace("/carrito")}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <MaterialCommunityIcons name="cart-outline" size={16} color={colores.marino} />
              <Texto v="etiqueta">{cantidadTotal}</Texto>
            </View>
          </RetroBoton>
        }
      />

      <View style={estilos.filtros}>
        <Chips opciones={opciones} seleccionado={filtro} onChange={setFiltro} />
      </View>

      {cargando ? <ActivityIndicator size="large" color={colores.marino} style={{ marginTop: 24 }} /> : null}
      {error ? <Texto style={{ textAlign: "center", margin: 16, color: colores.cereza }}>{error}</Texto> : null}

      <FlatList
        data={lista}
        keyExtractor={(p) => p.id.toString()}
        contentContainerStyle={{ padding: 16 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={cargando ? null : <Texto v="suave" style={{ textAlign: "center", marginTop: 40 }}>No hay productos en esta categoría</Texto>}
        renderItem={({ item }) => {
          const cantidad = enCarrito(item.id);
          return (
            <PopIn style={{ marginBottom: 14 }}>
              <RetroTarjeta>
                <View style={estilos.fila}>
                  <View style={{ flex: 1 }}>
                    <View style={estilos.categoria}>
                      <Texto v="etiqueta" style={{ fontSize: 10 }}>{item.categoria.toUpperCase()}</Texto>
                    </View>
                    <Texto v="retro" style={{ marginTop: 4 }}>{item.nombre}</Texto>
                    {item.descripcion ? <Texto v="suave" style={{ marginTop: 2 }}>{item.descripcion}</Texto> : null}
                    <View style={estilos.precioFila}>
                      <Texto v="retro">{dinero(item.precio)}</Texto>
                      {cantidad > 0 ? (
                        <View style={estilos.enCarrito}>
                          <Texto v="etiqueta" style={{ color: "#fff", fontSize: 10 }}>x{cantidad} en carrito</Texto>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <ProductoImagen nombre={item.nombre} categoria={item.categoria} imagenUrl={item.imagenUrl} tam={96} />
                </View>

                <View style={estilos.agregarFila}>
                  <View style={{ flex: 1 }}>
                    <CampoTexto
                      placeholder="Nota (ej. Sin cebolla)"
                      value={notas[item.id] ?? ""}
                      onChangeText={(t) => setNotas((n) => ({ ...n, [item.id]: t }))}
                      style={{ paddingVertical: 8, fontSize: 12 }}
                    />
                  </View>
                  <RetroBoton titulo="+ Agregar" tam="chico" onPress={() => agregarProducto(item)} style={{ marginBottom: 14 }} />
                </View>
              </RetroTarjeta>
            </PopIn>
          );
        }}
      />

      <BarraCliente activa="menu" />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.crema },
  filtros: { backgroundColor: colores.papel, borderBottomWidth: 2, borderBottomColor: colores.marino },
  fila: { flexDirection: "row", gap: 12 },
  categoria: { alignSelf: "flex-start", backgroundColor: colores.hielo, borderWidth: 1, borderColor: colores.marino, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 1 },
  precioFila: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  enCarrito: { backgroundColor: colores.cereza, borderWidth: 1, borderColor: colores.marino, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1 },
  agregarFila: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(22,50,79,0.15)" },
});
