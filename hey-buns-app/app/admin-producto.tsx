import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { categoriasService } from "../src/services/categoriasService";
import { productosService } from "../src/services/productosService";
import { obtenerMensajeError } from "../src/utils/errores";
import Chips from "../src/components/Chips";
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
      <View style={estilos.centro}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={estilos.contenedor}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>{editando ? "Editar producto" : "Nuevo producto"}</Text>

        <Text style={estilos.etiqueta}>Categoría</Text>
        <Chips
          envolver
          opciones={categorias.map((c) => ({ valor: c.id as number | null, etiqueta: c.nombre }))}
          seleccionado={categoriaId}
          onChange={setCategoriaId}
        />

        <Text style={estilos.etiqueta}>Nombre</Text>
        <TextInput style={estilos.input} value={nombre} onChangeText={setNombre} placeholder="Nombre del producto" />

        <Text style={estilos.etiqueta}>Descripción (opcional)</Text>
        <TextInput style={estilos.input} value={descripcion} onChangeText={setDescripcion} placeholder="Descripción" />

        <Text style={estilos.etiqueta}>Precio</Text>
        <TextInput
          style={estilos.input}
          value={precio}
          onChangeText={setPrecio}
          placeholder="99.00"
          keyboardType="decimal-pad"
        />

        <View style={estilos.filaSwitch}>
          <Text style={estilos.etiquetaSwitch}>Disponible</Text>
          <Switch value={disponible} onValueChange={setDisponible} trackColor={{ true: "#d35400" }} />
        </View>

        <TouchableOpacity style={[estilos.boton, guardando && estilos.botonDeshabilitado]} onPress={guardar} disabled={guardando}>
          {guardando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBoton}>Guardar</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.cancelar}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#fff" },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  contenido: { padding: 24 },
  titulo: { fontSize: 28, fontWeight: "bold", marginBottom: 16 },
  etiqueta: { fontSize: 15, fontWeight: "bold", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#999", borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 16 },
  filaSwitch: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  etiquetaSwitch: { fontSize: 16, fontWeight: "bold" },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center" },
  botonDeshabilitado: { opacity: 0.4 },
  textoBoton: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  cancelar: { textAlign: "center", marginTop: 20, color: "#d35400", fontSize: 16 },
});
