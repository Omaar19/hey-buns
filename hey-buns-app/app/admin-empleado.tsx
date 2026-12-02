import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { empleadosService } from "../src/services/empleadosService";
import { sucursalesService } from "../src/services/sucursalesService";
import { obtenerMensajeError } from "../src/utils/errores";
import Chips from "../src/components/Chips";
import { Sucursal } from "../src/types";

type Rol = "Admin" | "Cocinero" | "Mesero";

const ROLES = [
  { valor: "Cocinero" as Rol, etiqueta: "Cocinero" },
  { valor: "Mesero" as Rol, etiqueta: "Mesero" },
  { valor: "Admin" as Rol, etiqueta: "Admin" },
];

// Formulario para agregar un empleado o editar uno que ya existe (si llega el id)
export default function AdminEmpleado() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = !!id;

  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<Rol>("Cocinero");
  const [sucursalId, setSucursalId] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setSucursales(await sucursalesService.listar());
        if (id) {
          // La API no tiene "ver un empleado", se busca en la lista
          const todos = await empleadosService.listar();
          const emp = todos.find((e) => e.id === Number(id));
          if (emp) {
            setNombre(emp.nombre);
            setCorreo(emp.correo);
            setRol(emp.rol);
            setSucursalId(emp.sucursalId);
          }
        }
      } catch (e) {
        Alert.alert("No se pudo cargar", obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    })();
  }, [id]);

  const guardar = async () => {
    if (nombre.trim().length === 0) {
      Alert.alert("Datos incompletos", "Escribe el nombre");
      return;
    }
    if (!correo.includes("@")) {
      Alert.alert("Datos incompletos", "Escribe un correo válido");
      return;
    }
    if (!editando && password.length < 6) {
      Alert.alert("Datos incompletos", "La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (editando && password.length > 0 && password.length < 6) {
      Alert.alert("Datos incompletos", "La contraseña nueva debe tener al menos 6 caracteres");
      return;
    }
    if (rol !== "Admin" && sucursalId === null) {
      Alert.alert("Datos incompletos", "Elige la sucursal del empleado");
      return;
    }

    const datos = {
      nombre: nombre.trim(),
      correo: correo.trim(),
      password: password.length > 0 ? password : undefined,
      rol,
      sucursalId: rol === "Admin" ? null : sucursalId,
    };

    try {
      setGuardando(true);
      if (editando) await empleadosService.actualizar(Number(id), datos);
      else await empleadosService.crear(datos);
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
        <Text style={estilos.titulo}>{editando ? "Editar empleado" : "Nuevo empleado"}</Text>

        <Text style={estilos.etiqueta}>Nombre</Text>
        <TextInput style={estilos.input} value={nombre} onChangeText={setNombre} placeholder="Nombre" />

        <Text style={estilos.etiqueta}>Correo</Text>
        <TextInput
          style={estilos.input}
          value={correo}
          onChangeText={setCorreo}
          placeholder="correo@heybuns.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={estilos.etiqueta}>{editando ? "Contraseña nueva (déjala vacía para no cambiarla)" : "Contraseña"}</Text>
        <TextInput
          style={estilos.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Mínimo 6 caracteres"
          secureTextEntry
          autoCapitalize="none"
        />

        <Text style={estilos.etiqueta}>Rol</Text>
        <Chips envolver opciones={ROLES} seleccionado={rol} onChange={setRol} />

        {rol !== "Admin" ? (
          <>
            <Text style={estilos.etiqueta}>Sucursal</Text>
            <Chips
              envolver
              opciones={sucursales.map((s) => ({ valor: s.id as number | null, etiqueta: s.nombre }))}
              seleccionado={sucursalId}
              onChange={setSucursalId}
            />
          </>
        ) : (
          <Text style={estilos.nota}>El admin puede entrar a todas las sucursales</Text>
        )}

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
  nota: { fontSize: 14, color: "#666", marginBottom: 16 },
  boton: { backgroundColor: "#d35400", padding: 14, borderRadius: 6, alignItems: "center", marginTop: 8 },
  botonDeshabilitado: { opacity: 0.4 },
  textoBoton: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  cancelar: { textAlign: "center", marginTop: 20, color: "#d35400", fontSize: 16 },
});
