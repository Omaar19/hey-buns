import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import CampoTexto from "../src/components/CampoTexto";
import Chips from "../src/components/Chips";
import Encabezado from "../src/components/Encabezado";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { categoriasService } from "../src/services/categoriasService";
import { productosService } from "../src/services/productosService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
import { Categoria } from "../src/types";

// Formulario para crear un producto o editar uno que ya existe (si llega el id)
export default function AdminProducto() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = !!id;

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [imagenUrl, setImagenUrl] = useState("");
  const [disponible, setDisponible] = useState(true);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setCategorias(await categoriasService.listar());
        if (id) {
          const p = await productosService.obtener(Number(id));
          setCategoriaId(p.categoriaId);
          setNombre(p.nombre);
          setDescripcion(p.descripcion ?? "");
          setPrecio(String(p.precio));
          setImagenUrl(p.imagenUrl ?? "");
          setDisponible(p.disponible);
        }
      } catch (e) {
        Alert.alert("No se pudo cargar", obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    })();
  }, [id]);

  const guardar = async () => {
    const precioNumero = parseFloat(precio.replace(",", "."));
    if (nombre.trim().length === 0) {
      Alert.alert("Datos incompletos", "Escribe el nombre del producto");
      return;
    }
    if (categoriaId === null) {
      Alert.alert("Datos incompletos", "Elige una categoría");
      return;
    }
    if (isNaN(precioNumero) || precioNumero <= 0) {
      Alert.alert("Datos incompletos", "El precio debe ser mayor a 0");
      return;
    }

    const datos = {
      categoriaId,
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || undefined,
      precio: precioNumero,
      imagenUrl: imagenUrl.trim() || undefined,
      disponible,
    };

    try {
      setGuardando(true);
      if (editando) await productosService.actualizar(Number(id), datos);
      else await productosService.crear(datos);
      router.back();
    } catch (e) {
      Alert.alert("No se pudo guardar", obtenerMensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: colores.crema }}>
        <ActivityIndicator size="large" color={colores.marino} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colores.crema }}>
      <Encabezado
        titulo={editando ? "Editar producto" : "Nuevo producto"}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <RetroTarjeta style={{ marginBottom: 16 }}>
          <Texto v="etiqueta" style={{ marginBottom: 6 }}>Categoría</Texto>
          <Chips envolver opciones={categorias.map((c) => ({ valor: c.id as number | null, etiqueta: c.nombre }))} seleccionado={categoriaId} onChange={setCategoriaId} />

          <CampoTexto etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre del producto" />
          <CampoTexto etiqueta="Descripción (opcional)" value={descripcion} onChangeText={setDescripcion} placeholder="Descripción" />
          <CampoTexto etiqueta="Precio" value={precio} onChangeText={setPrecio} placeholder="99.00" keyboardType="decimal-pad" />
          <CampoTexto etiqueta="URL de la imagen (opcional)" value={imagenUrl} onChangeText={setImagenUrl} placeholder="https://..." autoCapitalize="none" />

          <View style={estilos.filaSwitch}>
            <Texto v="etiqueta" style={{ fontSize: 14 }}>Disponible</Texto>
            <Switch value={disponible} onValueChange={setDisponible} trackColor={{ true: colores.cielo, false: "#ccc" }} thumbColor={disponible ? colores.marino : "#f4f4f4"} />
          </View>
        </RetroTarjeta>

        <RetroBoton titulo="Guardar" tam="grande" cargando={guardando} onPress={guardar} />
        <RetroBoton titulo="Cancelar" variante="papel" tam="chico" onPress={() => router.back()} style={{ marginTop: 14, alignSelf: "center" }} />
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  filaSwitch: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
