import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import CampoTexto from "../src/components/CampoTexto";
import Chips from "../src/components/Chips";
import Encabezado from "../src/components/Encabezado";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { empleadosService } from "../src/services/empleadosService";
import { sucursalesService } from "../src/services/sucursalesService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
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
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: colores.crema }}>
        <ActivityIndicator size="large" color={colores.marino} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colores.crema }}>
      <Encabezado
        titulo={editando ? "Editar empleado" : "Nuevo empleado"}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <RetroTarjeta style={{ marginBottom: 16 }}>
          <CampoTexto etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre" />
          <CampoTexto etiqueta="Correo" value={correo} onChangeText={setCorreo} placeholder="correo@heybuns.com" autoCapitalize="none" keyboardType="email-address" />
          <CampoTexto
            etiqueta={editando ? "Contraseña nueva (vacía para no cambiarla)" : "Contraseña"}
            value={password}
            onChangeText={setPassword}
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            autoCapitalize="none"
          />

          <Texto v="etiqueta" style={{ marginBottom: 6 }}>Rol</Texto>
          <Chips envolver opciones={ROLES} seleccionado={rol} onChange={setRol} />

          {rol !== "Admin" ? (
            <>
              <Texto v="etiqueta" style={{ marginBottom: 6 }}>Sucursal</Texto>
              <Chips envolver opciones={sucursales.map((s) => ({ valor: s.id as number | null, etiqueta: s.nombre }))} seleccionado={sucursalId} onChange={setSucursalId} />
            </>
          ) : (
            <Texto v="suave">El admin puede entrar a todas las sucursales</Texto>
          )}
        </RetroTarjeta>

        <RetroBoton titulo="Guardar" tam="grande" cargando={guardando} onPress={guardar} />
        <RetroBoton titulo="Cancelar" variante="papel" tam="chico" onPress={() => router.back()} style={{ marginTop: 14, alignSelf: "center" }} />
      </ScrollView>
    </View>
  );
}
