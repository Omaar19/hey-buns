import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import BotonIcono from "../src/components/BotonIcono";
import Chips from "../src/components/Chips";
import Encabezado from "../src/components/Encabezado";
import PopIn from "../src/components/PopIn";
import RetroBoton from "../src/components/RetroBoton";
import RetroTarjeta from "../src/components/RetroTarjeta";
import Texto from "../src/components/Texto";
import { empleadosService } from "../src/services/empleadosService";
import { sucursalesService } from "../src/services/sucursalesService";
import { colores } from "../src/theme/tema";
import { obtenerMensajeError } from "../src/utils/errores";
import { Empleado, Sucursal } from "../src/types";

const ICONO_ROL: Record<string, any> = { Admin: "shield-account-outline", Cocinero: "chef-hat", Mesero: "room-service-outline" };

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

  const opciones = [{ valor: null as number | null, etiqueta: "Todos" }, ...sucursales.map((s) => ({ valor: s.id as number | null, etiqueta: s.nombre }))];

  return (
    <View style={{ flex: 1, backgroundColor: colores.crema }}>
      <Encabezado
        titulo="Empleados"
        subtitulo={`${empleados.length} empleados`}
        izquierda={
          <BotonIcono onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={colores.marino} />
          </BotonIcono>
        }
      />

      <View style={{ padding: 16, paddingBottom: 0 }}>
        <RetroBoton titulo="Agregar empleado" icono={<MaterialCommunityIcons name="plus" size={20} color={colores.marino} />} onPress={() => router.push("/admin-empleado")} />
      </View>

      <Chips opciones={opciones} seleccionado={filtro} onChange={setFiltro} />

      {error ? <Texto style={{ textAlign: "center", color: colores.cereza, margin: 12 }}>{error}</Texto> : null}

      <FlatList
        data={empleados}
        keyExtractor={(e) => e.id.toString()}
        contentContainerStyle={{ padding: 16, paddingTop: 4 }}
        ListEmptyComponent={<Texto v="suave" style={{ textAlign: "center", marginTop: 30 }}>No hay empleados</Texto>}
        renderItem={({ item }) => (
          <PopIn style={{ marginBottom: 14 }}>
            <RetroTarjeta>
              <View style={estilos.fila}>
                <View style={estilos.icono}>
                  <MaterialCommunityIcons name={ICONO_ROL[item.rol] ?? "account"} size={26} color={colores.marino} />
                </View>
                <View style={{ flex: 1 }}>
                  <Texto v="retro" style={{ fontSize: 17 }}>{item.nombre}</Texto>
                  <Texto v="suave">{item.correo}</Texto>
                  <Texto v="etiqueta" style={{ marginTop: 2 }}>
                    {item.rol}
                    {item.sucursal ? ` · ${item.sucursal}` : " · todas las sucursales"}
                  </Texto>
                </View>
              </View>
              <View style={estilos.acciones}>
                <RetroBoton titulo="Editar" tam="chico" variante="papel" style={{ flex: 1 }} onPress={() => router.push({ pathname: "/admin-empleado", params: { id: String(item.id) } })} />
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
  icono: { width: 48, height: 48, borderRadius: 12, backgroundColor: colores.hielo, borderWidth: 2, borderColor: colores.marino, alignItems: "center", justifyContent: "center" },
  acciones: { flexDirection: "row", gap: 10, marginTop: 12 },
});
