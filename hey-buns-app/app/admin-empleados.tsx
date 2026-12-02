import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { empleadosService } from "../src/services/empleadosService";
import { sucursalesService } from "../src/services/sucursalesService";
import { obtenerMensajeError } from "../src/utils/errores";
import Chips from "../src/components/Chips";
import { Empleado, Sucursal } from "../src/types";

// Lista de empleados con filtro por sucursal, editar y eliminar
export default function AdminEmpleados() {
  const router = useRouter();
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [filtro, setFiltro] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    sucursalesService.listar().then(setSucursales).catch(() => {});
  }, []);

  const cargar = useCallback(async () => {
    try {
      setEmpleados(await empleadosService.listar(filtro));
      setError("");
    } catch (e) {
      setError(obtenerMensajeError(e));
    }
  }, [filtro]);

  // Se recarga al volver a la pantalla y cuando cambia el filtro
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const confirmarEliminar = (emp: Empleado) => {
    Alert.alert("Eliminar empleado", `¿Seguro que quieres eliminar a ${emp.nombre}?`, [
      { text: "No" },
      {
        text: "Sí, eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await empleadosService.eliminar(emp.id);
            await cargar();
          } catch (e) {
            Alert.alert("No se pudo eliminar", obtenerMensajeError(e));
          }
        },
      },
    ]);
  };

  const opciones = [
    { valor: null as number | null, etiqueta: "Todos" },
    ...sucursales.map((s) => ({ valor: s.id as number | null, etiqueta: s.nombre })),
  ];

  return (
    <SafeAreaView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>Empleados</Text>
          <Text style={estilos.subtitulo}>{empleados.length} empleados</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={estilos.volver}>Volver</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={estilos.botonAgregar} onPress={() => router.push("/admin-empleado")}>
        <Text style={estilos.textoBoton}>Agregar empleado</Text>
      </TouchableOpacity>

      <Chips opciones={opciones} seleccionado={filtro} onChange={setFiltro} />

      {error ? <Text style={estilos.error}>{error}</Text> : null}

      <FlatList
        data={empleados}
        keyExtractor={(e) => e.id.toString()}
        renderItem={({ item }) => (
          <View style={estilos.tarjeta}>
            <View style={estilos.info}>
              <Text style={estilos.nombre}>{item.nombre}</Text>
              <Text style={estilos.detalle}>{item.correo}</Text>
              <Text style={estilos.detalle}>
                {item.rol}
                {item.sucursal ? ` · ${item.sucursal}` : " · todas las sucursales"}
              </Text>
            </View>
            <View style={estilos.acciones}>
              <TouchableOpacity
                style={estilos.botonEditar}
                onPress={() => router.push({ pathname: "/admin-empleado", params: { id: String(item.id) } })}
              >
                <Text style={estilos.textoEditar}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={estilos.botonEliminar} onPress={() => confirmarEliminar(item)}>
                <Text style={estilos.textoEliminar}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={estilos.vacio}>No hay empleados</Text>}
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
  botonAgregar: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center", marginHorizontal: 16 },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  error: { textAlign: "center", color: "#b00020", margin: 16 },
  vacio: { textAlign: "center", marginTop: 48, fontSize: 16, color: "#666" },
  tarjeta: { flexDirection: "row", borderWidth: 1, borderColor: "#999", borderRadius: 6, padding: 12, marginHorizontal: 16, marginBottom: 10 },
  info: { flex: 1 },
  nombre: { fontSize: 18, fontWeight: "bold" },
  detalle: { fontSize: 14, color: "#666", marginTop: 2 },
  acciones: { justifyContent: "center" },
  botonEditar: { borderWidth: 1, borderColor: "#d35400", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, marginBottom: 6, alignItems: "center" },
  textoEditar: { color: "#d35400", fontWeight: "bold" },
  botonEliminar: { borderWidth: 1, borderColor: "#b00020", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, alignItems: "center" },
  textoEliminar: { color: "#b00020", fontWeight: "bold" },
});
